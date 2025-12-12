const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createSubscription,
  getSubscriptions,
  getSubscription,
  updateSubscription,
  pauseSubscription,
  resumeSubscription,
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/auth');

// @route   POST /api/subscriptions
router.post(
  '/',
  protect,
  [
    body('product').notEmpty().withMessage('Product ID is required'),
    body('variant.quantity').isNumeric().withMessage('Variant quantity is required'),
    body('variant.unit').isIn(['ml', 'l', 'kg']).withMessage('Invalid unit'),
    body('schedule')
      .isIn(['daily', 'alternate', 'custom'])
      .withMessage('Invalid schedule'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  ],
  createSubscription
);

// @route   GET /api/subscriptions
router.get('/', protect, getSubscriptions);

// @route   GET /api/subscriptions/:id
router.get('/:id', protect, getSubscription);

// @route   PUT /api/subscriptions/:id
router.put('/:id', protect, updateSubscription);

// @route   PATCH /api/subscriptions/:id/pause
router.patch('/:id/pause', protect, pauseSubscription);

// @route   PATCH /api/subscriptions/:id/resume
router.patch('/:id/resume', protect, resumeSubscription);

module.exports = router;

