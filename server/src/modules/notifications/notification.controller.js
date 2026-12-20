

const asyncHandler        = require('../../utils/asyncHandler');
const ApiResponse         = require('../../utils/ApiResponse');
const notificationService = require('./notification.service');

const getNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.getNotifications(req.user._id, req.query);
  return ApiResponse.success(res, result);
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user, req);
  return ApiResponse.success(res, { notification }, 200, 'Notification marquée comme lue.');
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user, req);
  return ApiResponse.success(res, null, 200, 'Toutes les notifications sont lues.');
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Notification supprimée.');
});

module.exports = { getNotifications, markAsRead, markAllAsRead, deleteNotification };