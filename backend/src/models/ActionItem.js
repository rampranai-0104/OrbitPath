const mongoose = require('mongoose');

const ActionItemSchema = new mongoose.Schema({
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
    title: {
        type: String,
        required: [true, "Action title is required"]
    },
    description: String,
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    dueDate: Date,
    status: {
        type: String,
        enum: ['TODO', 'IN_PROGRESS', 'COMPLETED'],
        default: 'TODO'
    },
    completedDate: Date,
    tags: [String]
}, { timestamps: true });

module.exports = mongoose.model('ActionItem', ActionItemSchema);
