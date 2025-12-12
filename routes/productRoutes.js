const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { uploadMiddleware } = require('../config/cloudinary');

// @route   GET /api/products
router.get('/', getProducts);

// @route   GET /api/products/:id
router.get('/:id', getProduct);

// @route   POST /api/products
router.post(
  '/',
  protect,
  authorize('admin'),
  uploadMiddleware('image'),
  [
    body('name').notEmpty().withMessage('Product name is required'),
    body('category')
      .isIn(['A1 Milk', 'A2 Milk', 'Buffalo Milk', 'Cow Milk', 'Other'])
      .withMessage('Invalid category'),
    body('variants')
      .customSanitizer((value) => {
        // If variants is a string, try to parse it as JSON
        if (typeof value === 'string') {
          try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : value;
          } catch (e) {
            return value;
          }
        }
        return value;
      })
      .isArray({ min: 1 })
      .withMessage('At least one variant is required'),
    body('variants.*.quantity')
      .custom((value) => {
        if (value === null || value === undefined || value === '') {
          return false;
        }
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return !isNaN(num) && isFinite(num) && num > 0;
      })
      .withMessage('Variant quantity must be a valid positive number')
      .customSanitizer((value) => {
        return typeof value === 'string' ? parseFloat(value) : value;
      }),
    body('variants.*.unit')
      .isIn(['ml', 'l', 'kg'])
      .withMessage('Invalid unit'),
    body('variants.*.price')
      .custom((value) => {
        if (value === null || value === undefined || value === '') {
          return false;
        }
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return !isNaN(num) && isFinite(num) && num >= 0;
      })
      .withMessage('Variant price must be a valid positive number')
      .customSanitizer((value) => {
        return typeof value === 'string' ? parseFloat(value) : value;
      }),
  ],
  createProduct
);

// @route   PUT /api/products/:id
router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadMiddleware('image'),
  updateProduct
);

// @route   DELETE /api/products/:id
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;

