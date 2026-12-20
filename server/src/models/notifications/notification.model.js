

const mongoose = require('mongoose');

// ================================================================================
// notificationSchema: an in-app notification for admins/responsables
// --------------------------------------------------------------------------------
// Why?
//   - Notifies admins/responsables about new orders, status changes, etc.
//   - Each notification is targeted (specific user, role, or permission).
//   - Tracks who has read it (read_by array).
// Fields:
//   - type: notification type (order:created, order:status, ...)
//   - title, message: display text
//   - data: extra payload (order_id, tracking_code, ...)
//   - audience: who can see it (role slug, permission label, or 'all')
//   - read_by: array of user IDs who read it
//   - created_by: user who triggered it (optional)
// ================================================================================
const notificationSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: [200, 'Title trop long'] },
    message: { type: String, trim: true, maxlength: [500, 'Message trop long'] },
    data: { type: Object, default: {} },
    audience: { type: String, required: true, default: 'role:admin', index: true },
    read_by: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, versionKey: false }
);

// ================================================================================
// Indexes
// ================================================================================
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ audience: 1, createdAt: -1 });
notificationSchema.index({ read_by: 1 });

module.exports = mongoose.model('Notification', notificationSchema);