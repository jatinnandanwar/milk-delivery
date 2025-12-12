const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: ['A1 Milk', 'A2 Milk', 'Buffalo Milk', 'Cow Milk', 'Other'],
      default: 'A1 Milk',
    },
    variants: [
      {
        quantity: {
          type: Number,
          required: true, // e.g., 500 (for 500ml)
        },
        unit: {
          type: String,
          enum: ['ml', 'l', 'kg'],
          default: 'ml',
        },
        price: {
          type: Number,
          required: true,
        },
        isAvailable: {
          type: Boolean,
          default: true,
        },
      },
    ],
    image: {
      type: String, // Cloudinary URL
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    stock: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
productSchema.index({ isActive: 1 });
productSchema.index({ category: 1 });

module.exports = mongoose.model('Product', productSchema);

