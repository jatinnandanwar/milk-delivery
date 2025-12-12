const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    delivery: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Delivery',
    },
    amount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'online', 'wallet'],
    },
    paymentDate: Date,
    transactionId: String,
    invoiceNumber: {
      type: String,
      unique: true,
    },
    billingPeriod: {
      startDate: Date,
      endDate: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Generate invoice number before saving
billingSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Billing').countDocuments();
    this.invoiceNumber = `INV-${Date.now()}-${count + 1}`;
  }
  next();
});

// Indexes
billingSchema.index({ user: 1 });
billingSchema.index({ status: 1 });
billingSchema.index({ paymentDate: 1 });

module.exports = mongoose.model('Billing', billingSchema);

