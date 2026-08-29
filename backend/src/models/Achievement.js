const mongoose = require('mongoose');

const AchievementSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Student is required"]
    },
    title: {
        type: String,
        required: [true, "Achievement title is required"]
    },
    description: {
        type: String
    },
    category: {
        type: String,
        enum: ["ACADEMIC", "SPORTS", "TECHNICAL", "LEADERSHIP", "VOLUNTEERING", "COMPETITION", "CERTIFICATION", "OTHER"],
        required: [true, "Category is required"]
    },
    date: {
        type: Date,
        default: Date.now
    },
    organization: {
        type: String
    },
    certificateUrl: {
        type: String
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

module.exports = mongoose.model("Achievement", AchievementSchema);
