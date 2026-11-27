const { Bookmark, Problem } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const listBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ userId: req.user._id })
    .populate('problemId', 'title slug difficulty tags acceptanceRate')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: {
      bookmarks: bookmarks.filter((b) => b.problemId).map((b) => ({
        id: b._id,
        createdAt: b.createdAt,
        problem: b.problemId,
      })),
    },
  });
});

const addBookmark = asyncHandler(async (req, res) => {
  const { problemId } = req.params;
  const problem = await Problem.findOne({ _id: problemId, isPublished: true }).select('_id');
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  await Bookmark.findOneAndUpdate(
    { userId: req.user._id, problemId },
    { userId: req.user._id, problemId },
    { upsert: true, new: true }
  );

  res.status(201).json({
    success: true,
    message: 'Problem bookmarked.',
    data: { bookmarked: true },
  });
});

const removeBookmark = asyncHandler(async (req, res) => {
  const { problemId } = req.params;
  await Bookmark.findOneAndDelete({ userId: req.user._id, problemId });

  res.status(200).json({
    success: true,
    message: 'Bookmark removed.',
    data: { bookmarked: false },
  });
});

module.exports = {
  listBookmarks,
  addBookmark,
  removeBookmark,
};
