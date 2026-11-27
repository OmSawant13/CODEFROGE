const express = require('express');
const leaderboardController = require('../controllers/leaderboardController');

const router = express.Router();

router.get('/', leaderboardController.getGlobal);
router.get('/weekly', leaderboardController.getWeekly);
router.get('/monthly', leaderboardController.getMonthly);

module.exports = router;
