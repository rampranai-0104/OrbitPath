const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const Student = require('../models/Student');
const Coordinator = require('../models/Coordinator');
const User = require('../models/User');
const { generateActivationToken } = require('./activationService');
const { sendPasswordSetupEmail } = require('./emailService');
const { calculateRisk } = require('../utils/riskCalculator');
const { calculatePerformance } = require('../utils/performanceCalculator');

const processBulkStudentImport = async (filePath, coordinatorUserId) => {
    console.log('[IMPORT] Starting bulk student onboarding...');

    const coordinator = await Coordinator.findOne({
        $or: [{ user: coordinatorUserId }, { _id: coordinatorUserId }]
    });

    if (!coordinator) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        throw new Error('Coordinator profile not found');
    }

    const ext = path.extname(filePath).toLowerCase();
    let records = [];

    if (ext === '.csv') {
        records = await parseCSV(filePath);
    } else if (ext === '.xlsx' || ext === '.xls') {
        records = parseXLSX(filePath);
    } else {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        throw new Error('Unsupported file format. Allowed types: .csv, .xlsx, .xls');
    }

    console.log(`[IMPORT] Parsed ${records.length} records from uploaded file.`);

    let created = 0;
    let skipped = 0;
    let emailsSent = 0;
    let emailFailures = 0;
    const errors = [];

    const seenEmailsInFile = new Set();
    const seenRollNosInFile = new Set();
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    for (let index = 0; index < records.length; index++) {
        const row = records[index];
        const rowNum = index + 1;

        // Skip completely empty rows
        const values = Object.values(row).filter(v => v !== undefined && v !== null && String(v).trim() !== '');
        if (values.length === 0) {
            continue;
        }

        // Extract fields
        const rawRollNo = row.rollNo || row['Roll No'] || row['Roll Number'] || row.roll_no || row.RollNo;
        const rollNo = rawRollNo ? String(rawRollNo).trim() : '';

        let firstName = row.firstName || row['First Name'] || row.first_name || '';
        let lastName = row.lastName || row['Last Name'] || row.last_name || '';

        if (!firstName && row.name) {
            const parts = String(row.name).trim().split(/\s+/);
            firstName = parts[0] || '';
            lastName = parts.slice(1).join(' ') || 'Student';
        } else if (!firstName && row.Name) {
            const parts = String(row.Name).trim().split(/\s+/);
            firstName = parts[0] || '';
            lastName = parts.slice(1).join(' ') || 'Student';
        }

        if (!lastName) lastName = 'Student';

        const rawEmail = row.email || row['Email'] || row.Email;
        const email = rawEmail ? String(rawEmail).trim().toLowerCase() : '';
        const phone = row.phone || row['Phone'] || row.mobile || '';
        const grade = row.grade || row['Grade'] || row.Class || 'Grade 10';
        const section = row.section || row['Section'] || 'A';
        const attendancePercentage = Number(row.attendance || row['Attendance'] || row.attendancePercentage || 90);
        const academicPercentage = Number(row.academicScore || row['Academic Score'] || row.percentage || 75);

        // Validation: Required Fields
        if (!rollNo) {
            skipped++;
            errors.push({ row: rowNum, email: email || 'N/A', rollNo: 'N/A', reason: 'Missing required field: rollNo' });
            continue;
        }

        if (!firstName) {
            skipped++;
            errors.push({ row: rowNum, email: email || 'N/A', rollNo, reason: 'Missing required field: firstName or name' });
            continue;
        }

        if (!email) {
            skipped++;
            errors.push({ row: rowNum, email: 'N/A', rollNo, reason: 'Missing required field: email' });
            continue;
        }

        // Validation: Email format
        if (!emailRegex.test(email)) {
            skipped++;
            errors.push({ row: rowNum, email, rollNo, reason: 'Invalid email format' });
            continue;
        }

        // Validation: In-file duplicates
        if (seenEmailsInFile.has(email)) {
            skipped++;
            errors.push({ row: rowNum, email, rollNo, reason: 'Duplicate email in uploaded file' });
            continue;
        }

        if (seenRollNosInFile.has(rollNo)) {
            skipped++;
            errors.push({ row: rowNum, email, rollNo, reason: 'Duplicate roll number in uploaded file' });
            continue;
        }

        seenEmailsInFile.add(email);
        seenRollNosInFile.add(rollNo);

        // Validation: Database duplicates
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            skipped++;
            errors.push({ row: rowNum, email, rollNo, reason: 'Email already exists' });
            continue;
        }

        const existingStudent = await Student.findOne({ rollNo });
        if (existingStudent) {
            skipped++;
            errors.push({ row: rowNum, email, rollNo, reason: 'Roll number already exists' });
            continue;
        }

        // Generate Activation Token
        const { rawToken, hashedToken, expiresAt } = generateActivationToken();

        let createdUser = null;
        try {
            // 1. Create User (pending activation, no password)
            createdUser = await User.create({
                email,
                role: 'student',
                accountStatus: 'pending',
                isActive: false,
                activationToken: hashedToken,
                activationExpires: expiresAt
            });

            // 2. Calculate baseline scores
            const { score: riskScore, level: riskLevel } = calculateRisk({
                attendance: attendancePercentage,
                academicPercentage
            });
            const performanceScore = calculatePerformance([], attendancePercentage, 0);

            // 3. Create Student Document
            const student = await Student.create({
                user: createdUser._id,
                userId: createdUser._id,
                rollNo,
                firstName,
                lastName,
                email,
                phone,
                grade,
                section,
                learningCenter: coordinator.learningCenter,
                assignedCoordinator: coordinator._id,
                attendancePercentage,
                performanceScore,
                riskScore,
                riskLevel,
                status: 'ACTIVE',
                isActive: true
            });

            // Assign to coordinator
            if (!coordinator.assignedStudents.includes(student._id)) {
                coordinator.assignedStudents.push(student._id);
            }

            // 4. Send Activation Email with Frontend Link
            const resetUrl = `${frontendUrl}/set-password?token=${rawToken}`;
            const emailResult = await sendPasswordSetupEmail({
                to: email,
                studentName: firstName,
                resetUrl
            });

            if (emailResult.success) {
                emailsSent++;
            } else {
                emailFailures++;
                console.warn(`[IMPORT] Failed to send activation email to ${email}`);
            }

            created++;

        } catch (err) {
            console.error(`[IMPORT] Error processing row ${rowNum}:`, err.message);

            // Rollback User if Student creation failed
            if (createdUser && createdUser._id) {
                try {
                    await User.findByIdAndDelete(createdUser._id);
                    console.log(`[IMPORT] Rolled back User document for ${email} due to error.`);
                } catch (rollbackErr) {
                    console.error('[IMPORT] Rollback failed:', rollbackErr.message);
                }
            }

            skipped++;
            errors.push({ row: rowNum, email, rollNo, reason: err.message });
        }
    }

    await coordinator.save();

    // Clean up uploaded file
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    console.log(`[IMPORT] Completed: Total=${records.length}, Created=${created}, Skipped=${skipped}, EmailsSent=${emailsSent}, EmailFailures=${emailFailures}`);

    return {
        total: records.length,
        created,
        skipped,
        emailsSent,
        emailFailures,
        errors
    };
};

const parseCSV = (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
};

const parseXLSX = (filePath) => {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    return xlsx.utils.sheet_to_json(worksheet);
};

module.exports = {
    processBulkStudentImport
};
