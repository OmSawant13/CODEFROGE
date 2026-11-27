const mongoose = require('mongoose');

// Isolated collection for hidden test cases so public Problem queries can never leak them.
const problemTestCaseSchema = new mongoose.Schema(
  {
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    input: {
      type: String,
      required: true,
    },
    expectedOutput: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    weight: {
      type: Number,
      default: 1,
      min: 1,
    },
    isHidden: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

problemTestCaseSchema.index({ problemId: 1, order: 1 });

module.exports = mongoose.model('ProblemTestCase', problemTestCaseSchema);
