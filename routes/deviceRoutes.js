const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  registerDevice,
  unregisterDevice,
  getDevices,
} = require('../controllers/deviceController');
const { protect } = require('../middleware/auth');

// @route   POST /api/device/register
router.post(
  '/register',
  protect,
  [
    body('fcmToken').notEmpty().withMessage('FCM token is required'),
    body('deviceId').notEmpty().withMessage('Device ID is required'),
    body('deviceType')
      .optional()
      .isIn(['android', 'ios', 'web'])
      .withMessage('Invalid device type'),
  ],
  registerDevice
);

// @route   DELETE /api/device/unregister/:deviceId
router.delete('/unregister/:deviceId', protect, unregisterDevice);

// @route   GET /api/device
router.get('/', protect, getDevices);

module.exports = router;

