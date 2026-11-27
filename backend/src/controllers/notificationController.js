const { Notification } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(25)
    .lean();

  const unreadCount = notifications.filter((n) => !n.read).length;

  res.status(200).json({
    success: true,
    data: {
      notifications,
      unreadCount,
    },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { read: true },
    { new: true }
  );

  if (!updated) {
    throw new AppError('Notification not found.', 404);
  }

  res.status(200).json({
    success: true,
    data: { notification: updated },
  });
});

module.exports = {
  listNotifications,
  markAsRead,
};
