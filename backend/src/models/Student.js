const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    rollNo: {
        type: String,
        required: [true, "Roll number is required"],
        unique: true
    },
    firstName: {
        type: String,
        required: [true, "First name is required"]
    },
    lastName: {
        type: String,
        required: [true, "Last name is required"]
    },
    email: {
        type: String,
        required: true,
        lowercase: true
    },
    phone: String,
    grade: String,
    section: String,
    learningCenter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LearningCenter',
        required: true
    },
    assignedCoordinator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coordinator'
    },
    attendancePercentage: {
        type: Number,
        default: 100
    },
    performanceScore: {
        type: Number,
        default: 75
    },
    riskScore: {
        type: Number,
        default: 0
    },
    riskLevel: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        default: 'LOW'
    },
    status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE', 'GRADUATED', 'DROPPED'],
        default: 'ACTIVE'
    }
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
