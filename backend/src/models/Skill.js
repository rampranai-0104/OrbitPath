const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        'COMMUNICATION',
        'TECHNICAL',
        'LEADERSHIP',
        'ACADEMIC',
        'PROFESSIONAL',
        'PERSONAL',
        'LANGUAGES',
        'OTHER',
      ],
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: false,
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

module.exports = mongoose.model('Skill', skillSchema);
