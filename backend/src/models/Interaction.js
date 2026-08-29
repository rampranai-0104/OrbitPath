const mongoose = require('mongoose');

const InteractionSchema = new mongoose.Schema({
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
    type: {
        type: String,
        enum: ['COUNSELLING', 'ACADEMIC', 'CAREER', 'PERSONAL', 'FOLLOW_UP', 'OTHER'],
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    notes: String,
    outcome: String,
    tags: [String]
}, { timestamps: true });

module.exports = mongoose.model('Interaction', InteractionSchema);
