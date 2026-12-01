const mongoose = require('mongoose');
const { DIFFICULTIES, PROBLEM_CATEGORIES } = require('../utils/constants');

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const sampleTestCaseSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
  },
  { _id: false }
);

const starterCodeSchema = new mongoose.Schema(
  {
    python: { type: String, default: '' },
    javascript: { type: String, default: '' },
    java: { type: String, default: '' },
    cpp17: { type: String, default: '' },
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Problem title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Problem slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'],
    },
    description: {
      type: String,
      required: [true, 'Problem description is required'],
    },
    inputFormat: {
      type: String,
      default: '',
    },
    outputFormat: {
      type: String,
      default: '',
    },
    constraints: {
      type: [String],
      default: [],
    },
    difficulty: {
      type: String,
      enum: DIFFICULTIES,
      required: [true, 'Difficulty is required'],
    },
    tags: {
      type: [
        {
          type: String,
          enum: PROBLEM_CATEGORIES,
        },
      ],
      default: [],
    },
    examples: {
      type: [exampleSchema],
      default: [],
    },
    expectedTimeComplexity: {
      type: String,
      default: '',
    },
    expectedSpaceComplexity: {
      type: String,
      default: '',
    },
    editorial: {
      type: String,
      default: '',
    },
    // LeetCode-style function problems: { functionName, params[{name,type}], returnType,
    // outputParam?, compareMode? }. null means a classic stdin/stdout problem.
    // See src/judge/harness/types.js.
    signature: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    // Optional custom checker for problems with several correct answers: source of a JS
    // function (args, output, expected) => boolean. Never sent to clients.
    checker: {
      type: String,
      default: '',
      select: false,
    },
    hints: {
      type: [String],
      default: [],
    },
    // Link to the original problem this one is based on (statements are written independently).
    leetcodeUrl: {
      type: String,
      default: '',
    },
    // Position in the study path (lower first) and the day/topic it belongs to.
    order: {
      type: Number,
      default: 10000,
    },
    pathDay: {
      type: Number,
      default: null,
    },
    pathTopic: {
      type: String,
      default: '',
    },
    starterCode: {
      type: starterCodeSchema,
      default: () => ({}),
    },
    sampleTestCases: {
      type: [sampleTestCaseSchema],
      default: [],
    },
    timeLimit: {
      type: Number,
      default: 2, // seconds
      min: 0.5,
      max: 15,
    },
    memoryLimit: {
      type: Number,
      default: 256000, // KB (256 MB)
      min: 16000,
      max: 512000,
    },
    totalSubmissions: {
      type: Number,
      default: 0,
      min: 0,
    },
    acceptedSubmissions: {
      type: Number,
      default: 0,
      min: 0,
    },
    acceptanceRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

problemSchema.index({ difficulty: 1, tags: 1 });
problemSchema.index({ order: 1 });
problemSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('Problem', problemSchema);
