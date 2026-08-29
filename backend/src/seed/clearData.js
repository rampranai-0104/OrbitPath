const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Coordinator = require('../models/Coordinator');
const Student = require('../models/Student');
const AcademicRecord = require('../models/AcademicRecord');
const Interaction = require('../models/Interaction');
const SupportPlan = require('../models/SupportPlan');
const FollowUp = require('../models/FollowUp');
const Alert = require('../models/Alert');
const ActionItem = require('../models/ActionItem');
const Opportunity = require('../models/Opportunity');
const Notification = require('../models/Notification');
const Skill = require('../models/Skill');
const StudentSkill = require('../models/StudentSkill');
const CareerGoal = require('../models/CareerGoal');
const Achievement = require('../models/Achievement');
const StudentProgress = require('../models/StudentProgress');
const SupportRequest = require('../models/SupportRequest');

const clearSeedData = async () => {
    try {
        console.log('Connecting to database to clear data...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Database connected.');

        // Clear all student users and student-related collections
        await User.deleteMany({ role: 'student' });
        await Student.deleteMany({});
        await AcademicRecord.deleteMany({});
        await Interaction.deleteMany({});
        await SupportPlan.deleteMany({});
        await FollowUp.deleteMany({});
        await Alert.deleteMany({});
        await ActionItem.deleteMany({});
        await Opportunity.deleteMany({});
        await Notification.deleteMany({});
        await Skill.deleteMany({});
        await StudentSkill.deleteMany({});
        await CareerGoal.deleteMany({});
        await Achievement.deleteMany({});
        await StudentProgress.deleteMany({});
        await SupportRequest.deleteMany({});

        // Reset Coordinator's assigned students list
        await Coordinator.updateMany({}, { $set: { assignedStudents: [] } });

        console.log('\n--- SEED DATA REMOVED SUCCESSFULLY ---');
        console.log('All dummy students, interactions, support plans, and records have been deleted.');
        console.log('Your coordinator account and learning center are preserved:');
        console.log('Email: kdhanu0607@gmail.com');
        console.log('Ready for real data entry via bulk upload or API.');
        console.log('--------------------------------------\n');

        process.exit(0);
    } catch (err) {
        console.error('Error clearing data:', err);
        process.exit(1);
    }
};

clearSeedData();
