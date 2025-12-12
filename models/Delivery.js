const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema(
  {
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    deliveryBoy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    deliveredDate: Date,
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in_transit', 'delivered', 'failed', 'cancelled'],
      default: 'pending',
    },
    failureReason: {
      type: String,
      enum: ['gate_closed', 'missing_payment', 'address_not_found', 'customer_unavailable', 'other'],
    },
    failureNotes: String,
    deliveryProof: {
      type: String, // Cloudinary URL for image/video
    },
    cctvVideo: {
      type: String, // Cloudinary URL for CCTV video
    },
    location: {
      latitude: Number,
      longitude: Number,
      address: String,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'online', 'wallet'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
deliverySchema.index({ user: 1 });
deliverySchema.index({ deliveryBoy: 1 });
deliverySchema.index({ scheduledDate: 1 });
deliverySchema.index({ status: 1 });
deliverySchema.index({ subscription: 1 });

module.exports = mongoose.model('Delivery', deliverySchema);

