const mongoose = require('mongoose');
require('./LearningCenter');
require('./Student');

const CoordinatorSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    firstName: {
        type: String,
        required: [true, "First name is required"]
    },
    lastName: {
        type: String,
        required: [true, "Last name is required"]
    },
    email: {
        type: String,
        required: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, "Phone is required"],
        unique: true
    },
    learningCenter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LearningCenter',
        required: true
    },
    assignedStudents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Coordinator', CoordinatorSchema);
