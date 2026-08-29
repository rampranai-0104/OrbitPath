const mongoose = require('mongoose');

const StudentSkillSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Student is required"]
    },
    skill: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
        required: [true, "Skill is required"]
    },
    level: {
        type: String,
        enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"],
        default: "BEGINNER"
    },
    score: {
        type: Number,
        default: 0
    },
    evidence: {
        type: String
    },
    lastAssessedAt: {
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

StudentSkillSchema.index({ student: 1, skill: 1 }, { unique: true });

module.exports = mongoose.model("StudentSkill", StudentSkillSchema);
