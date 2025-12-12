const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  clearNotifications,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

// @route   GET /api/notifications
router.get('/', protect, getNotifications);

// @route   PATCH /api/notifications/read/:id
router.patch('/read/:id', protect, markAsRead);

// @route   DELETE /api/notifications/clear
router.delete('/clear', protect, clearNotifications);

module.exports = router;

