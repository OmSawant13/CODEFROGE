const express = require('express');
const { z } = require('zod');
const discussionController = require('../controllers/discussionController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const idParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID'),
  }),
});

const createDiscussionSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid problem ID'),
  }),
  body: z.object({
    title: z.string().trim().max(160).optional().default(''),
    content: z.string().trim().min(2, 'Content cannot be empty').max(5000),
    parentCommentId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .optional()
      .nullable(),
  }),
});

const problemDiscussionRouter = express.Router({ mergeParams: true });
problemDiscussionRouter.get('/', optionalAuth, validate(idParamSchema), discussionController.listDiscussions);
problemDiscussionRouter.post('/', protect, validate(createDiscussionSchema), discussionController.createDiscussion);

const discussionRouter = express.Router();
discussionRouter.post('/:id/upvote', protect, validate(idParamSchema), discussionController.toggleUpvote);
discussionRouter.delete('/:id', protect, validate(idParamSchema), discussionController.deleteDiscussion);

module.exports = {
  problemDiscussionRouter,
  discussionRouter,
};
