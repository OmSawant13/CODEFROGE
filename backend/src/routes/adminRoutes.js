const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorize, requireContestManagerOrAdmin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { updateUserRoleSchema } = require('../validators/authValidator');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/stats', authorize(ROLES.ADMIN), adminController.getPlatformStats);
router.get('/users', authorize(ROLES.ADMIN), adminController.listUsers);
router.get('/submissions', authorize(ROLES.ADMIN), adminController.listSubmissions);
router.patch(
  '/users/:id/role',
  authorize(ROLES.ADMIN),
  validate(updateUserRoleSchema),
  adminController.updateUserRole
);

router.get('/contest-workspace-access', requireContestManagerOrAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Contest management access granted.',
    data: {
      role: req.user.role,
      contestManagerApproved: req.user.contestManagerApproved,
    },
  });
});

module.exports = router;
