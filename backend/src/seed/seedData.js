const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Coordinator = require('../models/Coordinator');
const LearningCenter = require('../models/LearningCenter');
const Student = require('../models/Student');
const AcademicRecord = require('../models/AcademicRecord');
const Interaction = require('../models/Interaction');
const SupportPlan = require('../models/SupportPlan');
const FollowUp = require('../models/FollowUp');
const Alert = require('../models/Alert');
const ActionItem = require('../models/ActionItem');
const Opportunity = require('../models/Opportunity');
const Notification = require('../models/Notification');
const { hashPassword } = require('../utils/passwordHasher');

const seedData = async () => {
    try {
        console.log('Connecting to database...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Database connected.');

        // Clear all collections to ensure a fresh start
        await User.deleteMany({});
        await Coordinator.deleteMany({});
        await LearningCenter.deleteMany({});
        await Student.deleteMany({});
        await AcademicRecord.deleteMany({});
        await Interaction.deleteMany({});
        await SupportPlan.deleteMany({});
        await FollowUp.deleteMany({});
        await Alert.deleteMany({});
        await ActionItem.deleteMany({});
        await Opportunity.deleteMany({});
        await Notification.deleteMany({});

        console.log('Collections cleared.');

        // 1. Create Initial Learning Center
        const center = await LearningCenter.create({
            name: 'OrbitPath Hyderabad Center',
            location: 'Hyderabad, India',
            address: 'Hitech City, Hyderabad, Telangana',
            phone: '+91 9876543210',
            email: 'hyderabad@orbitpath.org'
        });

        // 2. Create Initial Coordinator Account
        const hashedPassword = await hashPassword('Password123!');
        const coordinatorUser = await User.create({
            email: 'kdhanu0607@gmail.com',
            password: hashedPassword,
            role: 'coordinator',
            accountStatus: 'active',
            isActive: true
        });

        const coordinator = await Coordinator.create({
            user: coordinatorUser._id,
            firstName: 'Dhanunjay',
            lastName: 'K',
            email: 'kdhanu0607@gmail.com',
            phone: '+91 9110520027',
            learningCenter: center._id,
            assignedStudents: []
        });

        center.coordinators.push(coordinator._id);
        await center.save();

        console.log('\n--- INITIAL SETUP COMPLETED ---');
        console.log('No dummy students or records created.');
        console.log('You can now log in and upload all student data through Postman:');
        console.log('Email: kdhanu0607@gmail.com');
        console.log('Password: Password123!');
        console.log('-------------------------------\n');

        process.exit(0);
    } catch (err) {
        console.error('Seed Error:', err);
        process.exit(1);
    }
};

seedData();
