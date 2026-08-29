const mongoose = require('mongoose');

const SupportRequestSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Student is required"]
    },
    category: {
        type: String,
        enum: ["ACADEMIC", "CAREER", "FINANCIAL", "PERSONAL", "TECHNICAL", "COLLEGE", "OTHER"],
        required: [true, "Category is required"]
    },
    subject: {
        type: String,
        required: [true, "Subject is required"]
    },
    description: {
        type: String,
        required: [true, "Description is required"]
    },
    priority: {
        type: String,
        enum: ["LOW", "MEDIUM", "HIGH"],
        default: "MEDIUM"
    },
    status: {
        type: String,
        enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
        default: "OPEN"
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

module.exports = mongoose.model("SupportRequest", SupportRequestSchema);
