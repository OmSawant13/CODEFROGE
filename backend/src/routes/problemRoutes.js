const express = require('express');
const problemController = require('../controllers/problemController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createProblemSchema,
  updateProblemSchema,
  problemIdParamSchema,
  addTestCasesSchema,
  deleteTestCaseSchema,
} = require('../validators/problemValidator');
const { ROLES } = require('../utils/constants');
const { problemDiscussionRouter } = require('./discussionRoutes');

const router = express.Router();

router.use('/:id/discussions', problemDiscussionRouter);

// Public / optional-auth endpoints (never expose hidden test cases)
router.get('/', optionalAuth, problemController.getProblems);
router.get('/:slug', optionalAuth, problemController.getProblemBySlug);

// Admin-only problem & hidden test case management
router.post('/', protect, authorize(ROLES.ADMIN), validate(createProblemSchema), problemController.createProblem);
router.put('/:id', protect, authorize(ROLES.ADMIN), validate(updateProblemSchema), problemController.updateProblem);
router.delete('/:id', protect, authorize(ROLES.ADMIN), validate(problemIdParamSchema), problemController.deleteProblem);

router.get(
  '/:id/testcases',
  protect,
  authorize(ROLES.ADMIN),
  validate(problemIdParamSchema),
  problemController.getProblemTestCases
);
router.post(
  '/:id/testcases',
  protect,
  authorize(ROLES.ADMIN),
  validate(addTestCasesSchema),
  problemController.addProblemTestCases
);
router.delete(
  '/:id/testcases/:tcId',
  protect,
  authorize(ROLES.ADMIN),
  validate(deleteTestCaseSchema),
  problemController.deleteProblemTestCase
);

module.exports = router;
