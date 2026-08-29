const mongoose = require('mongoose');

const SupportPlanSchema = new mongoose.Schema({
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
    objective: {
        type: String,
        required: [true, "Support objective is required"]
    },
    description: String,
    actions: [
        {
            title: String,
            description: String,
            dueDate: Date,
            completed: { type: Boolean, default: false }
        }
    ],
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
        default: 'PLANNED'
    },
    startDate: Date,
    targetDate: Date,
    progressNotes: [
        {
            note: String,
            date: { type: Date, default: Date.now }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('SupportPlan', SupportPlanSchema);
