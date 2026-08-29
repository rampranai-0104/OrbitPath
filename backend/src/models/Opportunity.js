const mongoose = require('mongoose');

const OpportunitySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Opportunity title is required"]
    },
    description: String,
    type: {
        type: String,
        enum: ['scholarship', 'internship', 'training', 'competition', 'career_program', 'other'],
        required: true
    },
    provider: String,
    deadline: Date,
    eligibilityCriteria: String,
    link: String,
    associatedStudents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coordinator'
    }
}, { timestamps: true });

module.exports = mongoose.model('Opportunity', OpportunitySchema);
