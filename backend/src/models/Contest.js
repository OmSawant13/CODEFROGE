const mongoose = require('mongoose');
const { CONTEST_STATUSES } = require('../utils/constants');

const contestProblemSchema = new mongoose.Schema(
  {
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    points: {
      type: Number,
      default: 100,
      min: 1,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const contestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Contest title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Contest slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'],
    },
    description: {
      type: String,
      required: [true, 'Contest description is required'],
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 10,
    },
    problemIds: {
      type: [contestProblemSchema],
      default: [],
    },
    scoringRules: {
      penaltyMinutesPerWrongSubmission: { type: Number, default: 5, min: 0 },
      partialScoring: { type: Boolean, default: false },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: CONTEST_STATUSES,
      default: 'upcoming',
    },
  },
  {
    timestamps: true,
  }
);

contestSchema.index({ startTime: 1, endTime: 1 });
contestSchema.index({ status: 1 });

module.exports = mongoose.model('Contest', contestSchema);
