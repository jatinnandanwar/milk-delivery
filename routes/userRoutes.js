const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// @route   GET /api/user
router.get('/', protect, getProfile);

// @route   PUT /api/user
router.put(
  '/',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('alternativeNumber')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
    body('phoneNumber')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),
  ],
  updateProfile
);

// @route   POST /api/user/address
router.post(
  '/address',
  protect,
  [
    body('addressLine1').notEmpty().withMessage('Address line 1 is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required'),
    body('pincode').notEmpty().withMessage('Pincode is required'),
  ],
  addAddress
);

// @route   PUT /api/user/address/:addressId
router.put('/address/:addressId', protect, updateAddress);

// @route   DELETE /api/user/address/:addressId
router.delete('/address/:addressId', protect, deleteAddress);

module.exports = router;

