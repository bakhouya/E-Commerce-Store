

const router = require('express').Router();
const { protect } = require('../auth/auth.middleware');
const notificationController = require('./notification.controller');

router.get('/', protect, notificationController.getNotifications);
router.put('/:id/read', protect, notificationController.markAsRead);
router.put('/read-all', protect, notificationController.markAllAsRead);
router.delete('/:id', protect, notificationController.deleteNotification);

module.exports = router;