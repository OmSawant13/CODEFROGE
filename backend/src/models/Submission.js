const mongoose = require('mongoose');
const { SUPPORTED_LANGUAGES, VERDICTS } = require('../utils/constants');

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    contestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest',
      default: null,
    },
    language: {
      type: String,
      enum: SUPPORTED_LANGUAGES,
      required: true,
    },
    sourceCode: {
      type: String,
      required: true,
      maxlength: [65536, 'Source code cannot exceed 64 KB'],
    },
    verdict: {
      type: String,
      enum: VERDICTS,
      default: 'Pending',
    },
    executionTime: {
      type: Number, // milliseconds
      default: 0,
      min: 0,
    },
    memoryUsed: {
      type: Number, // KB
      default: 0,
      min: 0,
    },
    passedTestCases: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalTestCases: {
      type: Number,
      default: 0,
      min: 0,
    },
    // 0-based index of the first failing test case (null when accepted or not judged yet)
    failedTestCase: {
      type: Number,
      default: null,
    },
    compileOutput: {
      type: String,
      default: '',
    },
    errorMessage: {
      type: String,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

submissionSchema.index({ userId: 1, submittedAt: -1 });
submissionSchema.index({ problemId: 1, verdict: 1 });
// "Beats X%" stats compare accepted submissions per problem and language.
submissionSchema.index({ problemId: 1, language: 1, verdict: 1, executionTime: 1 });
submissionSchema.index({ userId: 1, problemId: 1, verdict: 1 });
submissionSchema.index({ contestId: 1, userId: 1, submittedAt: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
