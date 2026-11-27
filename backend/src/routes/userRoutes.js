const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { updateProfileSchema } = require('../validators/authValidator');

const router = express.Router();

router.get('/dashboard', protect, userController.getDashboard);
router.put('/profile', protect, validate(updateProfileSchema), userController.updateProfile);
router.get('/:username', userController.getPublicProfile);
router.get('/:username/stats', userController.getUserStats);

module.exports = router;
