const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserDetails,
  getMonthlyRevenue,
  getProductStats,
  getSubscriptionMetrics,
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

module.exports = router;

