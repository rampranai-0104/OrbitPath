const mongoose = require('mongoose');

const FollowUpSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    coordinator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coordinator',
        required: true
    },
    scheduledDate: {
        type: Date,
        required: true
    },
    notes: String,
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['PENDING', 'COMPLETED', 'MISSED', 'CANCELLED'],
        default: 'PENDING'
    },
    completedDate: Date,
    completionNotes: String
}, { timestamps: true });

module.exports = mongoose.model('FollowUp', FollowUpSchema);
