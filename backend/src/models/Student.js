const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    userId: {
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
        required: [true, "Email is required"],
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Invalid email"]
    },
    phone: {
        type: String
    },
    dateOfBirth: {
        type: Date
    },
    gender: {
        type: String,
        enum: ["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]
    },
    grade: {
        type: String,
        required: [true, "Grade is required"]
    },
    section: {
        type: String,
        default: "A"
    },
    learningCenter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LearningCenter',
        required: [true, "Learning center is required"]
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
        enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
        default: "LOW"
    },
    status: {
        type: String,
        enum: ["ACTIVE", "INACTIVE", "GRADUATED", "DROPPED"],
        default: "ACTIVE"
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model("Student", StudentSchema);
