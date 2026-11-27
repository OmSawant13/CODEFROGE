const asyncHandler = require('../utils/asyncHandler');
const submissionService = require('../services/submissionService');

const runCode = asyncHandler(async (req, res) => {
  const result = await submissionService.runSampleTests(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const submitCode = asyncHandler(async (req, res) => {
  const submission = await submissionService.submitSolution({
    userId: req.user._id,
    ...req.body,
  });

  res.status(202).json({
    success: true,
    message: 'Submission queued for evaluation.',
    data: { submission },
  });
});

const getSubmissions = asyncHandler(async (req, res) => {
  const data = await submissionService.listSubmissions(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data,
  });
});

const getSubmissionById = asyncHandler(async (req, res) => {
  const submission = await submissionService.getSubmissionById(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { submission },
  });
});

module.exports = {
  runCode,
  submitCode,
  getSubmissions,
  getSubmissionById,
};
