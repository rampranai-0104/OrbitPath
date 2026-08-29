const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  marks: {
    type: Number,
    required: true,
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
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    academicYear: {
      type: String,
      required: true,
    },
    className: {
      type: String,
      required: true,
    },
    institution: {
      type: String,
      required: false,
    },
    subjects: [subjectSchema],
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    attendance: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
    },
    achievements: {
      type: [String],
      default: [],
    },
    remarks: {
      type: String,
      required: false,
    },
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

// Index for student queries
academicRecordSchema.index({ studentId: 1, academicYear: 1 });

module.exports = mongoose.model('AcademicRecord', academicRecordSchema);
