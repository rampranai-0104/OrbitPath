const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Invalid email"]
    },
    password: {
        type: String,
        minlength: 8,
        select: false,
        required: function () {
            return this.accountStatus === 'active';
        }
    },
    role: {
        type: String,
        enum: ["student", "coordinator"],
        required: true
    },
    accountStatus: {
        type: String,
        enum: ["pending", "active", "suspended"],
        default: "active"
    },
    activationToken: {
        type: String,
        select: false
    },
    activationExpires: {
        type: Date,
        select: false
    },
    isActive: {
        type: Boolean,
        default: true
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

module.exports = mongoose.model("User", UserSchema);
