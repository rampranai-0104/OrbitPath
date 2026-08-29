const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    category: {
      type: String,
      enum: [
        'ACADEMIC',
        'SPORTS',
        'TECHNICAL',
        'LEADERSHIP',
        'VOLUNTEERING',
        'COMPETITION',
        'CERTIFICATION',
        'OTHER',
      ],
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: false,
    },
    organization: {
      type: String,
      required: false,
    },
    certificateUrl: {
      type: String,
      required: false,
      validate: {
        validator: function (v) {
          return !v || /^https?:\/\/.+/.test(v);
        },
        message: 'Invalid URL format',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for student queries
achievementSchema.index({ studentId: 1, category: 1 });

module.exports = mongoose.model('Achievement', achievementSchema);
