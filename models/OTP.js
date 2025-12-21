const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index - MongoDB will automatically delete expired documents
    },
    attempts: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Index for faster lookups by phone number
otpSchema.index({ phoneNumber: 1 });

// Remove expired OTPs older than 1 hour (cleanup)
otpSchema.pre('save', function (next) {
  // This is handled by TTL index, but we can add additional cleanup if needed
  next();
});

module.exports = mongoose.model('OTP', otpSchema);