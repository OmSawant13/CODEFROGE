const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');

const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find({})
      .select('-passwordHash -refreshTokens -passwordResetTokenHash -passwordResetExpires')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments({}),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map((u) => u.toPublicProfile()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, contestManagerApproved } = req.body;

  if (req.user._id.toString() === id && role !== ROLES.ADMIN) {
    throw new AppError('Administrators cannot demote their own account.', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  user.role = role;
  if (role === ROLES.CONTEST_MANAGER) {
    user.contestManagerApproved =
      contestManagerApproved !== undefined ? contestManagerApproved : true;
  } else {
    user.contestManagerApproved = false;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User role updated successfully.',
    data: {
      user: user.toPublicProfile(),
    },
  });
});

module.exports = {
  listUsers,
  updateUserRole,
};
