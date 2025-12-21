const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  // Customer routes
  getTodayDelivery,
  getDeliveryHistory,
  getCCTVVideo,
  // Delivery boy routes
  deliveryBoyLogin,
  getTodayAssignedDeliveries,
  markDelivered,
  markFailed,
  // Admin routes
  getOptimizedRoutes,
  reassignDelivery,
} = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/auth');
const { uploadMiddleware } = require('../config/cloudinary');

// ==================== CUSTOMER ROUTES ====================

// @route   GET /api/delivery/today
router.get('/today', protect, getTodayDelivery);

// @route   GET /api/delivery/history
router.get('/history', protect, getDeliveryHistory);

// @route   GET /api/delivery/cctv/:deliveryId
router.get('/cctv/:deliveryId', protect, getCCTVVideo);

// ==================== DELIVERY BOY ROUTES ====================

// @route   POST /api/delivery/login
router.post(
  '/login',
  [
    body('phoneNumber')
      .notEmpty()
      .withMessage('Phone number is required')
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
    body('otp')
      .notEmpty()
      .withMessage('OTP is required')
      .isLength({ min: 6, max: 6 })
      .withMessage('OTP must be 6 digits'),
  ],
  deliveryBoyLogin
);

// @route   GET /api/delivery/list/today
router.get('/list/today', protect, authorize('delivery_boy'), getTodayAssignedDeliveries);

// @route   PATCH /api/delivery/mark-delivered/:id
router.patch(
  '/mark-delivered/:id',
  protect,
  authorize('delivery_boy'),
  uploadMiddleware('deliveryProof'),
  [
    body('latitude').optional().isNumeric(),
    body('longitude').optional().isNumeric(),
  ],
  markDelivered
);

// @route   PATCH /api/delivery/mark-failed/:id
router.patch(
  '/mark-failed/:id',
  protect,
  authorize('delivery_boy'),
  [
    body('failureReason')
      .isIn(['gate_closed', 'missing_payment', 'address_not_found', 'customer_unavailable', 'other'])
      .withMessage('Invalid failure reason'),
  ],
  markFailed
);

module.exports = router;

