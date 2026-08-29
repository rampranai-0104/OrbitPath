const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const Student = require('../models/Student');
const Coordinator = require('../models/Coordinator');
const { calculateRisk } = require('../utils/riskCalculator');
const { calculatePerformance } = require('../utils/performanceCalculator');

const processBulkStudentImport = async (filePath, coordinatorUserId) => {
    const coordinator = await Coordinator.findOne({ user: coordinatorUserId });
    if (!coordinator) {
        throw new Error('Coordinator profile not found');
    }

    const ext = path.extname(filePath).toLowerCase();
    let records = [];

    if (ext === '.csv') {
        records = await parseCSV(filePath);
    } else if (ext === '.xlsx' || ext === '.xls') {
        records = parseXLSX(filePath);
    } else {
        throw new Error('Unsupported file format');
    }

    let successCount = 0;
    let failedCount = 0;
    const errors = [];
    const createdStudentIds = [];

    for (let index = 0; index < records.length; index++) {
        const row = records[index];
        try {
            const rollNo = row.rollNo || row['Roll No'] || row['Roll Number'] || row.roll_no;
            const firstName = row.firstName || row['First Name'] || row.first_name || row.Name?.split(' ')[0];
            const lastName = row.lastName || row['Last Name'] || row.last_name || row.Name?.split(' ')[1] || 'Student';
            const email = row.email || row['Email'] || `${rollNo.toLowerCase()}@student.orbitpath.edu`;
            const phone = row.phone || row['Phone'] || row.mobile || '';
            const grade = row.grade || row['Grade'] || row.Class || 'Grade 10';
            const section = row.section || row['Section'] || 'A';
            const attendancePercentage = Number(row.attendance || row['Attendance'] || row.attendancePercentage || 90);
            const academicPercentage = Number(row.academicScore || row['Academic Score'] || row.percentage || 75);

            if (!rollNo || !firstName) {
                failedCount++;
                errors.push({ row: index + 1, message: 'Missing required fields: rollNo or firstName' });
                continue;
            }

            const { score: riskScore, level: riskLevel } = calculateRisk({
                attendance: attendancePercentage,
                academicPercentage
            });

            const performanceScore = calculatePerformance([], attendancePercentage, 0);

            const studentData = {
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
                riskLevel
            };

            const student = await Student.findOneAndUpdate(
                { rollNo },
                studentData,
                { upsert: true, new: true, runValidators: true }
            );

            if (!coordinator.assignedStudents.includes(student._id)) {
                coordinator.assignedStudents.push(student._id);
            }
            createdStudentIds.push(student._id);
            successCount++;
        } catch (err) {
            failedCount++;
            errors.push({ row: index + 1, message: err.message });
        }
    }

    await coordinator.save();

    // Cleanup uploaded file
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    return {
        totalProcessed: records.length,
        successCount,
        failedCount,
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
            .on('error', (err) => reject(err));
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
