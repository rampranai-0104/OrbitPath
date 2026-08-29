const mongoose = require('mongoose');

const supportRequestSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['ACADEMIC', 'CAREER', 'FINANCIAL', 'PERSONAL', 'TECHNICAL', 'COLLEGE', 'OTHER'],
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
      index: true,
    },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for common queries
supportRequestSchema.index({ studentId: 1, status: 1 });
supportRequestSchema.index({ studentId: 1, createdAt: -1 });

module.exports = mongoose.model('SupportRequest', supportRequestSchema);
