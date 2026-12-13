


const Notification                              = require('../../models/notifications/notification.model');
const ApiError                                  = require('../../utils/ApiError');
const { logAction }                             = require('../../utils/auditLog');
const { emitNotification }                      = require('../../utils/socket');
const { NOTIFICATION_MESSAGES }                 = require('./notification.constants');
const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const User                                      = require('../../models/accounts/user.model');




// ================================================================================
// createNotification: create + emit (real-time)
// ================================================================================
const createNotification = async ({ type, title, message, data = {}, audience = 'all', created_by = null }, _req = null) => {

  const notification = await Notification.create({ type, title, message, data, audience, created_by });
  emitNotification(notification);
  return notification;

};
// ================================================================================


// ================================================================================
// getNotifications: list notifications for the current user
// --------------------------------------------------------------------------------
// A user sees notifications where audience matches their roles/permissions.
// Supports pagination + unread filter.
// ================================================================================
const getNotifications = async (userId, query = {}) => {
  
    const { page, limit, skip } = getPagination(query);
    const user = await User.findById(userId).populate({
      path: 'roles',
      populate: { path: 'permissions' },
    }).lean();

    if (!user) throw new ApiError(404, 'Utilisateur introuvable.');

    const audiences = ['all'];
    for (const role of user.roles || []) {
      audiences.push(`role:${role.slug}`);
      for (const perm of role.permissions || []) {
        audiences.push(`permission:${perm.label}`);
      }
    }

    const filter = { audience: { $in: audiences } };
    if (query.unread === 'true') {
      filter.read_by = { $ne: user._id };
    }

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Notification.countDocuments(filter),
    ]);

    return {
      notifications: notifications.map((n) => ({
        ...n,
        is_read: n.read_by.some((id) => id.toString() === user._id.toString()),
      })),
      pagination: buildPaginationMeta(total, page, limit),
    };

};
// ================================================================================


// ================================================================================
// markAsRead: mark one notification as read for the current user
// ================================================================================
const markAsRead = async (notificationId, user, _req = null) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) throw new ApiError(404, NOTIFICATION_MESSAGES.NOT_FOUND);

  if (notification.read_by.some((id) => id.toString() === user._id.toString())) {
    return notification;
  }

  notification.read_by.push(user._id);
  await notification.save();

  return notification;
};
// ================================================================================


// ================================================================================
// markAllAsRead: mark all notifications as read for the current user
// ================================================================================
const markAllAsRead = async (user, _req = null) => {
  const audiences = ['all'];
  for (const role of user.roles || []) {
    audiences.push(`role:${role.slug}`);
    for (const perm of role.permissions || []) {
      audiences.push(`permission:${perm.label}`);
    }
  }

  await Notification.updateMany(
    { audience: { $in: audiences }, read_by: { $ne: user._id } },
    { $addToSet: { read_by: user._id } }
  );

  return true;
};
// ================================================================================


// ================================================================================
// deleteNotification: admin deletes a notification
// ================================================================================
const deleteNotification = async (notificationId, req = null, actor = null) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) throw new ApiError(404, NOTIFICATION_MESSAGES.NOT_FOUND);

  await Notification.deleteOne({ _id: notificationId });

  logAction(
    'notification:deleted',
    req,
    actor,
    { _id: notification._id, title: notification.title },
    NOTIFICATION_MESSAGES.DELETED
  );

  return true;
};
// ================================================================================


module.exports = { createNotification, getNotifications, markAsRead, markAllAsRead, deleteNotification };
