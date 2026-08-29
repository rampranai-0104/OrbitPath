const mongoose = require('mongoose');

const CareerGoalSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Student is required"]
    },
    targetCareer: {
        type: String,
        required: [true, "Target career is required"]
    },
    targetField: {
        type: String
    },
    targetDegree: {
        type: String
    },
    targetCollege: {
        type: String
    },
    graduationYear: {
        type: Number
    },
    motivation: {
        type: String
    },
    requiredSkills: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill'
    }],
    status: {
        type: String,
        enum: ["PLANNING", "IN_PROGRESS", "ACHIEVED", "PAUSED"],
        default: "PLANNING"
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

module.exports = mongoose.model("CareerGoal", CareerGoalSchema);
