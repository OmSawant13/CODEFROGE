const mongoose = require('mongoose');

const solvedEntrySchema = new mongoose.Schema(
  {
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    pointsEarned: { type: Number, default: 0 },
    wrongAttempts: { type: Number, default: 0 },
    solvedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const contestParticipantSchema = new mongoose.Schema(
  {
    contestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
    },
    penalty: {
      type: Number,
      default: 0,
      min: 0,
    },
    solvedProblems: {
      type: [solvedEntrySchema],
      default: [],
    },
    rank: {
      type: Number,
      default: null,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

contestParticipantSchema.index({ contestId: 1, userId: 1 }, { unique: true });
contestParticipantSchema.index({ contestId: 1, score: -1, penalty: 1 });

module.exports = mongoose.model('ContestParticipant', contestParticipantSchema);
