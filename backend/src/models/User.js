const mongoose = require('mongoose');
const { ROLES } = require('../utils/constants');

const refreshTokenSubSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    family: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
    // Hash of the token this one replaced, so a request that lost a refresh race can be
    // told apart from a stolen, replayed token.
    rotatedFrom: { type: String, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-z0-9_]+$/, 'Username may only contain lowercase letters, numbers, and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: [300, 'Bio cannot exceed 300 characters'],
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.STUDENT,
    },
    contestManagerApproved: {
      type: Boolean,
      default: false,
    },
    totalSolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    easySolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    mediumSolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    hardSolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    solvedProblemIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem',
      },
    ],
    lessonProgress: {
      type: Map,
      of: Number,
      default: {},
    },
    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastSolvedDate: {
      type: Date,
      default: null,
    },
    refreshTokens: {
      type: [refreshTokenSubSchema],
      default: [],
      select: false,
    },
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ totalPoints: -1, totalSolved: -1 });
userSchema.index({ role: 1 });

userSchema.methods.toPublicProfile = function toPublicProfile() {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    avatar: this.avatar,
    bio: this.bio,
    role: this.role,
    contestManagerApproved: this.contestManagerApproved,
    totalSolved: this.totalSolved,
    easySolved: this.easySolved,
    mediumSolved: this.mediumSolved,
    hardSolved: this.hardSolved,
    totalPoints: this.totalPoints,
    currentStreak: this.currentStreak,
    longestStreak: this.longestStreak,
    lastSolvedDate: this.lastSolvedDate,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
