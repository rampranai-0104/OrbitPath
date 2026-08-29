const mongoose = require('mongoose');

const studentProgressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,
      index: true,
    },
    academicScore: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
      default: 0,
    },
    attendanceScore: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
      default: 0,
    },
    skillScore: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
      default: 0,
    },
    careerReadinessScore: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
      default: 0,
    },
    overallProgress: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
      default: 0,
    },
    completedGoals: {
      type: Number,
      required: false,
      min: 0,
      default: 0,
    },
    totalGoals: {
      type: Number,
      required: false,
      min: 0,
      default: 0,
    },
    completedActivities: {
      type: Number,
      required: false,
      min: 0,
      default: 0,
    },
    totalActivities: {
      type: Number,
      required: false,
      min: 0,
      default: 0,
    },
    lastCalculatedAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('StudentProgress', studentProgressSchema);
