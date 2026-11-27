const asyncHandler = require('../utils/asyncHandler');
const problemService = require('../services/problemService');

const getProblems = asyncHandler(async (req, res) => {
  const data = await problemService.listProblems(req.query, req.user);
  res.status(200).json({
    success: true,
    data,
  });
});

const getProblemBySlug = asyncHandler(async (req, res) => {
  const problem = await problemService.getProblemBySlug(req.params.slug, req.user);
  res.status(200).json({
    success: true,
    data: { problem },
  });
});

const createProblem = asyncHandler(async (req, res) => {
  const problem = await problemService.createProblem(req.body, req.user._id);
  res.status(201).json({
    success: true,
    message: 'Problem created successfully.',
    data: { problem },
  });
});

const updateProblem = asyncHandler(async (req, res) => {
  const problem = await problemService.updateProblem(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Problem updated successfully.',
    data: { problem },
  });
});

const deleteProblem = asyncHandler(async (req, res) => {
  await problemService.deleteProblem(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Problem deleted successfully.',
  });
});

const getProblemTestCases = asyncHandler(async (req, res) => {
  const data = await problemService.listHiddenTestCases(req.params.id);
  res.status(200).json({
    success: true,
    data,
  });
});

const addProblemTestCases = asyncHandler(async (req, res) => {
  const testCases = await problemService.addHiddenTestCases(req.params.id, req.body.testCases);
  res.status(201).json({
    success: true,
    message: 'Test cases added successfully.',
    data: { testCases },
  });
});

const deleteProblemTestCase = asyncHandler(async (req, res) => {
  await problemService.deleteHiddenTestCase(req.params.id, req.params.tcId);
  res.status(200).json({
    success: true,
    message: 'Test case deleted successfully.',
  });
});

module.exports = {
  getProblems,
  getProblemBySlug,
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemTestCases,
  addProblemTestCases,
  deleteProblemTestCase,
};
