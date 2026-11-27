const express = require('express');
const contestController = require('../controllers/contestController');
const { protect, optionalAuth, requireContestManagerOrAdmin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { createContestSchema, contestIdParamSchema } = require('../validators/contestValidator');

const router = express.Router();

router.get('/', optionalAuth, contestController.getContests);
router.get('/:id', optionalAuth, validate(contestIdParamSchema), contestController.getContestById);
router.post(
  '/',
  protect,
  requireContestManagerOrAdmin,
  validate(createContestSchema),
  contestController.createContest
);
router.post(
  '/:id/register',
  protect,
  validate(contestIdParamSchema),
  contestController.registerForContest
);
router.get(
  '/:id/leaderboard',
  validate(contestIdParamSchema),
  contestController.getContestLeaderboard
);
router.get(
  '/:id/submissions',
  protect,
  requireContestManagerOrAdmin,
  validate(contestIdParamSchema),
  contestController.getContestSubmissions
);

module.exports = router;
