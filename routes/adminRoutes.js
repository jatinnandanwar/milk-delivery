const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getUsers,
  getUserDetails,
  getMonthlyRevenue,
  getProductStats,
  getSubscriptionMetrics,
  createDeliveryBoy,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/users
router.get('/users', getUsers);

// @route   GET /api/admin/user/:id
router.get('/user/:id', getUserDetails);

// @route   GET /api/admin/revenue/monthly
router.get('/revenue/monthly', getMonthlyRevenue);

// @route   GET /api/admin/products/stats
router.get('/products/stats', getProductStats);

// @route   GET /api/admin/subscriptions/monthly
router.get('/subscriptions/monthly', getSubscriptionMetrics);

// @route   POST /api/admin/delivery-boys
router.post(
  '/delivery-boys',
  [
    body('phoneNumber')
      .notEmpty()
      .withMessage('Phone number is required')
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
    body('name')
      .notEmpty()
      .withMessage('Name is required')
      .trim()
      .isLength({ min: 2 })
      .withMessage('Name must be at least 2 characters'),
    // body('otp')
    //   .notEmpty()
    //   .withMessage('OTP is required')
    //   .isLength({ min: 6, max: 6 })
    //   .withMessage('OTP must be 6 digits'),
  ],
  createDeliveryBoy
);

module.exports = router;

