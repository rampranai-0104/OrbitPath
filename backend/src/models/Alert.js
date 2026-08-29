const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
    coordinator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coordinator',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    },
    type: {
        type: String,
        enum: ['risk_alert', 'followup_overdue', 'performance_drop', 'inactivity', 'support_plan_attention'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    actionUrl: String
}, { timestamps: true });

module.exports = mongoose.model('Alert', AlertSchema);
