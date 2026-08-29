const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      // Will reference User model once shared authentication is implemented
      required: true,
      unique: true,
      index: true,
    },
    studentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    dateOfBirth: {
      type: Date,
      required: false,
    },
    gender: {
      type: String,
      enum: ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'],
      required: false,
    },
    phone: {
      type: String,
      required: false,
      validate: {
        validator: function (v) {
          return !v || /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(v);
        },
        message: 'Invalid phone number format',
      },
    },
    address: {
      type: String,
      required: false,
    },
    state: {
      type: String,
      required: false,
    },
    learningCenter: {
      type: String,
      required: false,
    },
    programme: {
      type: String,
      enum: ['SETHU', 'STAMBHA'],
      required: true,
    },
    educationLevel: {
      type: String,
      enum: [
        'MIDDLE_SCHOOL',
        'HIGH_SCHOOL',
        'INTERMEDIATE',
        'DIPLOMA',
        'BACHELORS',
        'MASTERS',
        'OTHER',
      ],
      required: false,
    },
    currentClass: {
      type: String,
      required: false,
    },
    institution: {
      type: String,
      required: false,
    },
    interests: {
      type: [String],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    challenges: {
      type: [String],
      default: [],
    },
    aspirations: {
      type: String,
      required: false,
    },
    profileCompletion: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for common queries
studentSchema.index({ userId: 1, isActive: 1 });

module.exports = mongoose.model('Student', studentSchema);
