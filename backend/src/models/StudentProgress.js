const mongoose = require('mongoose');

const StudentProgressSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Student is required"],
        unique: true
    },
    academicScore: {
        type: Number,
        default: 0
    },
    attendanceScore: {
        type: Number,
        default: 0
    },
    skillScore: {
        type: Number,
        default: 0
    },
    careerReadinessScore: {
        type: Number,
        default: 0
    },
    overallProgress: {
        type: Number,
        default: 0
    },
    completedGoals: {
        type: Number,
        default: 0
    },
    totalGoals: {
        type: Number,
        default: 0
    },
    completedActivities: {
        type: Number,
        default: 0
    },
    totalActivities: {
        type: Number,
        default: 0
    },
    lastCalculatedAt: {
        type: Date,
        default: Date.now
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

module.exports = mongoose.model("StudentProgress", StudentProgressSchema);
