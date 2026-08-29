const mongoose = require('mongoose');

const studentSkillSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
      index: true,
    },
    level: {
      type: String,
      enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'],
      default: 'BEGINNER',
      required: true,
    },
    score: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
    },
    evidence: {
      type: String,
      required: false,
    },
    lastAssessedAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique combination of studentId and skillId
studentSkillSchema.index({ studentId: 1, skillId: 1 }, { unique: true });
studentSkillSchema.index({ studentId: 1 });
studentSkillSchema.index({ skillId: 1 });

module.exports = mongoose.model('StudentSkill', studentSkillSchema);
