const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const problemRoutes = require('./problemRoutes');
const submissionRoutes = require('./submissionRoutes');
const userRoutes = require('./userRoutes');
const bookmarkRoutes = require('./bookmarkRoutes');
const { discussionRouter } = require('./discussionRoutes');
const notificationRoutes = require('./notificationRoutes');
const leaderboardRoutes = require('./leaderboardRoutes');
const contestRoutes = require('./contestRoutes');
const sprintRoutes = require('./sprintRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  const dbReadyState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    service: 'CodeForge API',
    database: dbStatusMap[dbReadyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/problems', problemRoutes);
router.use('/submissions', submissionRoutes);
router.use('/users', userRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/discussions', discussionRouter);
router.use('/notifications', notificationRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/contests', contestRoutes);
router.use('/sprints', sprintRoutes);

module.exports = router;
