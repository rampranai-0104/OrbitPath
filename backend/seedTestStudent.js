const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./src/models/User');
const Student = require('./src/models/Student');
const AcademicRecord = require('./src/models/AcademicRecord');
const { hashPassword } = require('./src/utils/passwordHasher');

const seedTestStudent = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        const existing = await User.findOne({ email: 'teststudent@orbitpath.org' });
        if (existing) {
            console.log("Test student already exists.");
            process.exit(0);
        }

        const hashedPassword = await hashPassword('Student123!');
        const studentUser = await User.create({
            email: 'teststudent@orbitpath.org',
            password: hashedPassword,
            role: 'student',
            accountStatus: 'active',
            isActive: true
        });

        const LearningCenter = require('./src/models/LearningCenter');
        const center = await LearningCenter.findOne();

        const student = await Student.create({
            user: studentUser._id,
            firstName: 'John',
            lastName: 'Doe',
            email: 'teststudent@orbitpath.org',
            rollNo: 'STU1001',
            grade: '10',
            section: 'A',
            learningCenter: center._id
        });

        await AcademicRecord.create({
            student: student._id,
            examName: 'Midterm 2026',
            subject: 'Mathematics',
            score: 95,
            totalMarks: 100,
            date: new Date()
        });

        console.log('Test student created: teststudent@orbitpath.org / Student123!');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedTestStudent();
