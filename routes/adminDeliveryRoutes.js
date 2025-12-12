const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getOptimizedRoutes,
  reassignDelivery,
} = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/auth');

// All admin delivery routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/delivery/routes
router.get('/routes', getOptimizedRoutes);

// @route   PUT /api/admin/delivery/reassign/:id
router.put(
  '/reassign/:id',
  [body('deliveryBoyId').notEmpty().withMessage('Delivery boy ID is required')],
  reassignDelivery
);

module.exports = router;

