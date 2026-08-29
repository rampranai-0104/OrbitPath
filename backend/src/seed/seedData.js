const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Coordinator = require('../models/Coordinator');
const LearningCenter = require('../models/LearningCenter');
const Student = require('../models/Student');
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
        console.log('Connecting to database for seeding...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Database connected.');

        // Clear existing data
        await User.deleteMany({});
        await Coordinator.deleteMany({});
        await LearningCenter.deleteMany({});
        await Student.deleteMany({});
        await Interaction.deleteMany({});
        await SupportPlan.deleteMany({});
        await FollowUp.deleteMany({});
        await Alert.deleteMany({});
        await ActionItem.deleteMany({});
        await Opportunity.deleteMany({});
        await Notification.deleteMany({});

        console.log('Existing collections cleared.');

        // 1. Create Learning Center
        const center = await LearningCenter.create({
            name: 'OrbitPath Hyderabad Center',
            location: 'Hyderabad, India',
            address: 'Hitech City, Hyderabad, Telangana',
            phone: '+91 9876543210',
            email: 'hyderabad@orbitpath.org'
        });
        console.log('Learning Center created:', center.name);

        // 2. Create Coordinator User & Profile
        const hashedPassword = await hashPassword('Password123!');
        const coordinatorUser = await User.create({
            email: 'coordinator@orbitpath.org',
            password: hashedPassword,
            role: 'coordinator',
            isActive: true
        });

        const coordinator = await Coordinator.create({
            user: coordinatorUser._id,
            firstName: 'Rajesh',
            lastName: 'Kumar',
            email: 'coordinator@orbitpath.org',
            phone: '+91 9123456789',
            learningCenter: center._id,
            assignedStudents: []
        });

        center.coordinators.push(coordinator._id);
        await center.save();

        console.log('Coordinator created:', coordinator.firstName, coordinator.lastName);

        // 3. Create Sample Students
        const student1 = await Student.create({
            rollNo: 'STU1001',
            firstName: 'Ananya',
            lastName: 'Sharma',
            email: 'ananya.sharma@student.orbitpath.edu',
            phone: '+91 9811122233',
            grade: 'Grade 10',
            section: 'A',
            learningCenter: center._id,
            assignedCoordinator: coordinator._id,
            attendancePercentage: 88,
            performanceScore: 82,
            riskScore: 15,
            riskLevel: 'LOW'
        });

        const student2 = await Student.create({
            rollNo: 'STU1002',
            firstName: 'Vikram',
            lastName: 'Verma',
            email: 'vikram.verma@student.orbitpath.edu',
            phone: '+91 9822233344',
            grade: 'Grade 10',
            section: 'B',
            learningCenter: center._id,
            assignedCoordinator: coordinator._id,
            attendancePercentage: 62,
            performanceScore: 55,
            riskScore: 65,
            riskLevel: 'HIGH'
        });

        coordinator.assignedStudents = [student1._id, student2._id];
        await coordinator.save();

        console.log('Sample Students created.');

        // 4. Create Sample Interaction
        await Interaction.create({
            student: student2._id,
            coordinator: coordinator._id,
            type: 'COUNSELLING',
            date: new Date(),
            notes: 'Discussed attendance decline over past 3 weeks. Student expressed difficulty in travel.',
            outcome: 'Agreed on bus transportation support and weekly check-in.',
            tags: ['attendance', 'transportation']
        });

        // 5. Create Sample Support Plan & Action Item
        await SupportPlan.create({
            student: student2._id,
            coordinator: coordinator._id,
            objective: 'Improve Attendance & Remedial Math Support',
            description: 'Provide transport pass and pair with peer tutor for math improvement.',
            priority: 'high',
            status: 'IN_PROGRESS',
            actions: [
                {
                    title: 'Issue Transport Pass',
                    description: 'Coordinate with local center manager for bus pass',
                    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                    completed: false
                }
            ]
        });

        await ActionItem.create({
            student: student2._id,
            coordinator: coordinator._id,
            title: 'Arrange Parent Meeting',
            description: 'Discuss attendance support plan with student guardian',
            priority: 'high',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
            status: 'TODO'
        });

        // 6. Create High Risk Alert
        await Alert.create({
            coordinator: coordinator._id,
            student: student2._id,
            type: 'risk_alert',
            title: 'High Risk Alert: Vikram Verma',
            message: 'Attendance dropped below 65%. High probability of dropout.',
            severity: 'high',
            isRead: false
        });

        // 7. Create Opportunity
        await Opportunity.create({
            title: 'STEM Excellence Scholarship 2026',
            description: 'Full merit scholarship for high school students in STEM fields.',
            type: 'scholarship',
            provider: 'Global Tech Foundation',
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            associatedStudents: [student1._id],
            createdBy: coordinator._id
        });

        console.log('\n--- SEED COMPLETED SUCCESSFULLY ---');
        console.log('Login Credentials:');
        console.log('Email: coordinator@orbitpath.org');
        console.log('Password: Password123!');
        console.log('------------------------------------\n');

        process.exit(0);
    } catch (err) {
        console.error('Seed Error:', err);
        process.exit(1);
    }
};

seedData();
