const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  marksObtained: {
    type: Number,
    min: 0,
  },
  maxMarks: {
    type: Number,
    min: 0,
  },
  marks: {
    type: Number,
    min: 0,
    max: 100,
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    required: false,
  },
});

const academicRecordSchema = new mongoose.Schema(
  {
    // Student references (support both from different branches)
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },

    // Academic period information
    term: {
      type: String,
      required: false,
    },
    academicYear: {
      type: String,
      required: true,
    },
    className: {
      type: String,
      required: false,
    },
    institution: {
      type: String,
      required: false,
    },

    // Subject details
    subjects: [subjectSchema],

    // Overall marks and performance metrics
    totalMarks: {
      type: Number,
      required: false,
    },
    maxTotalMarks: {
      type: Number,
      required: false,
    },
    percentage: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
    },
    gpa: {
      type: Number,
      required: false,
    },

    // Attendance and other metrics
    attendance: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
    },

    // Additional information
    achievements: {
      type: [String],
      default: [],
    },
    remarks: {
      type: String,
      required: false,
    },

    // Audit trail
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      // Will reference User model once shared authentication is implemented
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common queries
academicRecordSchema.index({ studentId: 1, academicYear: 1 });
academicRecordSchema.index({ student: 1, academicYear: 1 });
academicRecordSchema.index({ studentId: 1 });
academicRecordSchema.index({ student: 1 });

module.exports = mongoose.model('AcademicRecord', academicRecordSchema);
