const { Discussion, Problem } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const listDiscussions = asyncHandler(async (req, res) => {
  const { id: problemId } = req.params;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const [threads, total] = await Promise.all([
    Discussion.find({ problemId, parentCommentId: null, isDeleted: false })
      .populate('userId', 'username avatar role')
      .sort({ upvotes: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Discussion.countDocuments({ problemId, parentCommentId: null, isDeleted: false }),
  ]);

  const threadIds = threads.map((t) => t._id);
  const replies =
    threadIds.length > 0
      ? await Discussion.find({
          problemId,
          parentCommentId: { $in: threadIds },
          isDeleted: false,
        })
          .populate('userId', 'username avatar role')
          .sort({ createdAt: 1 })
          .lean()
      : [];

  const replyMap = new Map();
  for (const r of replies) {
    const key = r.parentCommentId.toString();
    if (!replyMap.has(key)) replyMap.set(key, []);
    replyMap.get(key).push({
      ...r,
      hasUpvoted: req.user
        ? (r.upvotedBy || []).some((uid) => uid.toString() === req.user._id.toString())
        : false,
    });
  }

  const enriched = threads.map((t) => ({
    ...t,
    hasUpvoted: req.user
      ? (t.upvotedBy || []).some((uid) => uid.toString() === req.user._id.toString())
      : false,
    replies: replyMap.get(t._id.toString()) || [],
  }));

  res.status(200).json({
    success: true,
    data: {
      discussions: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

const createDiscussion = asyncHandler(async (req, res) => {
  const { id: problemId } = req.params;
  const { title = '', content, parentCommentId = null } = req.body;

  const problem = await Problem.findOne({ _id: problemId, isPublished: true }).select('_id');
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  if (parentCommentId) {
    const parent = await Discussion.findOne({ _id: parentCommentId, problemId, isDeleted: false });
    if (!parent) {
      throw new AppError('Parent comment not found.', 404);
    }
  }

  const created = await Discussion.create({
    userId: req.user._id,
    problemId,
    title: parentCommentId ? '' : title,
    content,
    parentCommentId: parentCommentId || null,
  });

  const populated = await Discussion.findById(created._id)
    .populate('userId', 'username avatar role')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Discussion posted.',
    data: {
      discussion: {
        ...populated,
        hasUpvoted: false,
        replies: [],
      },
    },
  });
});

const toggleUpvote = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const discussion = await Discussion.findOne({ _id: id, isDeleted: false });
  if (!discussion) {
    throw new AppError('Discussion not found.', 404);
  }

  const userIdStr = req.user._id.toString();
  const alreadyUpvoted = discussion.upvotedBy.some((uid) => uid.toString() === userIdStr);

  if (alreadyUpvoted) {
    discussion.upvotedBy = discussion.upvotedBy.filter((uid) => uid.toString() !== userIdStr);
  } else {
    discussion.upvotedBy.push(req.user._id);
  }
  discussion.upvotes = discussion.upvotedBy.length;
  await discussion.save();

  res.status(200).json({
    success: true,
    data: {
      upvotes: discussion.upvotes,
      hasUpvoted: !alreadyUpvoted,
    },
  });
});

const deleteDiscussion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const discussion = await Discussion.findById(id);
  if (!discussion || discussion.isDeleted) {
    throw new AppError('Discussion not found.', 404);
  }

  const isOwner = discussion.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to delete this comment.', 403);
  }

  discussion.isDeleted = true;
  await discussion.save();

  res.status(200).json({
    success: true,
    message: 'Comment deleted.',
  });
});

module.exports = {
  listDiscussions,
  createDiscussion,
  toggleUpvote,
  deleteDiscussion,
};
