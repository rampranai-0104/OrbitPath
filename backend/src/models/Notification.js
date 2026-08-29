const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    coordinator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coordinator',
        required: true
    },
    type: String,
    message: {
        type: String,
        required: true
    },
    relatedEntity: mongoose.Schema.Types.ObjectId,
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
