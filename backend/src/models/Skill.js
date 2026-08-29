const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Skill name is required"],
        unique: true
    },
    category: {
        type: String,
        enum: ["COMMUNICATION", "TECHNICAL", "LEADERSHIP", "ACADEMIC", "PROFESSIONAL", "PERSONAL", "LANGUAGES", "OTHER"],
        required: [true, "Category is required"]
    },
    description: {
        type: String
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

module.exports = mongoose.model("Skill", SkillSchema);
