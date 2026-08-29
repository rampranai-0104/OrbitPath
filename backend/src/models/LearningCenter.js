const mongoose = require('mongoose');

const LearningCenterSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Learning center name is required"],
        unique: true
    },
    location: {
        type: String,
        required: [true, "Location is required"]
    },
    address: String,
    phone: String,
    email: String,
    coordinators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coordinator'
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('LearningCenter', LearningCenterSchema);
