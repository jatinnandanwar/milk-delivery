const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { category, isActive } = req.query;
    const query = {};

    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const products = await Product.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message,
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
      error: error.message,
    });
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const productData = {
      ...req.body,
      createdBy: req.user.id,
    };

    // Parse variants if it's a JSON string
    if (productData.variants && typeof productData.variants === 'string') {
      try {
        productData.variants = JSON.parse(productData.variants);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: 'Invalid variants format. Must be a valid JSON array.',
        });
      }
    }

    // Convert string numbers to actual numbers for variants
    if (productData.variants && Array.isArray(productData.variants)) {
      productData.variants = productData.variants.map((variant) => ({
        ...variant,
        quantity: typeof variant.quantity === 'string' ? parseFloat(variant.quantity) : variant.quantity,
        price: typeof variant.price === 'string' ? parseFloat(variant.price) : variant.price,
      }));
    }

    // Convert stock if it's a string
    if (productData.stock !== undefined) {
      productData.stock = typeof productData.stock === 'string' ? parseFloat(productData.stock) : productData.stock;
    }

    // Add image URL if uploaded
    if (req.file) {
      productData.image = req.file.path;
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: error.message,
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const updateData = { ...req.body };

    // Parse variants if it's a JSON string
    if (updateData.variants && typeof updateData.variants === 'string') {
      try {
        updateData.variants = JSON.parse(updateData.variants);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: 'Invalid variants format. Must be a valid JSON array.',
        });
      }
    }

    // Convert string numbers to actual numbers for variants
    if (updateData.variants && Array.isArray(updateData.variants)) {
      updateData.variants = updateData.variants.map((variant) => ({
        ...variant,
        quantity: typeof variant.quantity === 'string' ? parseFloat(variant.quantity) : variant.quantity,
        price: typeof variant.price === 'string' ? parseFloat(variant.price) : variant.price,
      }));
    }

    // Convert stock if it's a string
    if (updateData.stock !== undefined) {
      updateData.stock = typeof updateData.stock === 'string' ? parseFloat(updateData.stock) : updateData.stock;
    }

    // Update image if uploaded
    if (req.file) {
      updateData.image = req.file.path;
    }

    product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message,
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message,
    });
  }
};

