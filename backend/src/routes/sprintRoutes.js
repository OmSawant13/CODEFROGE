const express = require('express');
const sprintController = require('../controllers/sprintController');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Public; signed-in users also get their progress.
router.get('/', optionalAuth, sprintController.listSprints);
router.get('/:id', optionalAuth, sprintController.getSprint);

module.exports = router;
