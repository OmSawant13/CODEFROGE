const express = require('express');
const bookmarkController = require('../controllers/bookmarkController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { z } = require('zod');

const problemParamSchema = z.object({
  params: z.object({
    problemId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid problem ID'),
  }),
});

const router = express.Router();

router.use(protect);

router.get('/', bookmarkController.listBookmarks);
router.post('/:problemId', validate(problemParamSchema), bookmarkController.addBookmark);
router.delete('/:problemId', validate(problemParamSchema), bookmarkController.removeBookmark);

module.exports = router;
