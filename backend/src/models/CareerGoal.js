const mongoose = require('mongoose');

const careerGoalSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    targetCareer: {
      type: String,
      required: true,
    },
    targetField: {
      type: String,
      required: false,
    },
    targetDegree: {
      type: String,
      required: false,
    },
    targetCollege: {
      type: String,
      required: false,
    },
    graduationYear: {
      type: Number,
      required: false,
    },
    motivation: {
      type: String,
      required: false,
    },
    requiredSkills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    status: {
      type: String,
      enum: ['PLANNING', 'IN_PROGRESS', 'ACHIEVED', 'PAUSED'],
      default: 'PLANNING',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for student queries
careerGoalSchema.index({ studentId: 1, status: 1 });

module.exports = mongoose.model('CareerGoal', careerGoalSchema);
