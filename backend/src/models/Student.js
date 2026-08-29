const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    // User reference and authentication
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      // Will reference User model once shared authentication is implemented
      unique: true,
      index: true,
    },

    // Student identification
    rollNo: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
    },
    studentId: {
      type: String,
      unique: true,
      index: true,
    },

    // Personal information
    firstName: {
      type: String,
      required: [true, 'First name is required'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    phone: {
      type: String,
      validate: {
        validator: function (v) {
          return !v || /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(v);
        },
        message: 'Invalid phone number format',
      },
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
    address: {
      type: String,
      required: false,
    },
    state: {
      type: String,
      required: false,
    },

    // Academic information
    grade: String,
    section: String,
    currentClass: {
      type: String,
      required: false,
    },
    institution: {
      type: String,
      required: false,
    },
    programme: {
      type: String,
      enum: ['SETHU', 'STAMBHA'],
      required: false,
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

    // Learning center
    learningCenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LearningCenter',
    },

    // Coordinator assignment
    assignedCoordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Coordinator',
    },

    // Student profile fields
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

    // Performance tracking (Coordinator perspective)
    attendancePercentage: {
      type: Number,
      default: 100,
    },
    performanceScore: {
      type: Number,
      default: 75,
    },
    riskScore: {
      type: Number,
      default: 0,
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'LOW',
    },

    // Status
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'GRADUATED', 'DROPPED'],
      default: 'ACTIVE',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Indexes for common queries
studentSchema.index({ userId: 1, isActive: 1 });
studentSchema.index({ user: 1, isActive: 1 });
studentSchema.index({ rollNo: 1 });

module.exports = mongoose.model('Student', studentSchema);
