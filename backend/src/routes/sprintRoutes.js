const express = require('express');
const sprintController = require('../controllers/sprintController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Public; signed-in users also get their progress.
router.get('/', optionalAuth, sprintController.listSprints);
router.get('/:id', optionalAuth, sprintController.getSprint);
router.put('/:id/progress', protect, sprintController.saveProgress);

module.exports = router;
