const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    variant: {
      quantity: Number,
      unit: String,
      price: Number,
    },
    quantity: {
      type: Number,
      default: 1, // Number of units per delivery
    },
    schedule: {
      type: String,
      enum: ['daily', 'alternate', 'custom'],
      required: true,
    },
    customDays: [
      {
        type: Number, // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
      },
    ],
    startDate: {
      type: Date,
      required: true,
    },
    endDate: Date,
    address: {
      addressLine1: String,
      addressLine2: String,
      city: String,
      state: String,
      pincode: String,
      landmark: String,
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled', 'completed'],
      default: 'active',
    },
    pausedUntil: Date,
    totalAmount: {
      type: Number,
      default: 0,
    },
    billingCycle: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'monthly',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ startDate: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);

