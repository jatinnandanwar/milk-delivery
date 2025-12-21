const User = require('../models/User');
const Product = require('../models/Product');
const Subscription = require('../models/Subscription');
const Delivery = require('../models/Delivery');
const Billing = require('../models/Billing');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = { isDeleted: false };

    if (role) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-refreshTokens')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message,
    });
  }
};

// @desc    Get user details with orders and billing
// @route   GET /api/admin/user/:id
// @access  Private/Admin
exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-refreshTokens');

    if (!user || user.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const subscriptions = await Subscription.find({ user: user._id }).populate('product');
    const deliveries = await Delivery.find({ user: user._id })
      .populate('product')
      .populate('deliveryBoy', 'name phoneNumber')
      .sort({ scheduledDate: -1 })
      .limit(50);
    const billings = await Billing.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: {
        user,
        subscriptions,
        deliveries,
        billings,
        stats: {
          totalSubscriptions: subscriptions.length,
          totalDeliveries: deliveries.length,
          totalBilling: billings.reduce((sum, bill) => sum + bill.amount, 0),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user details',
      error: error.message,
    });
  }
};

// @desc    Get monthly revenue
// @route   GET /api/admin/revenue/monthly
// @access  Private/Admin
exports.getMonthlyRevenue = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const billings = await Billing.find({
      paymentDate: {
        $gte: startDate,
        $lte: endDate,
      },
      status: 'paid',
    });

    // Group by month
    const monthlyRevenue = {};
    for (let month = 0; month < 12; month++) {
      monthlyRevenue[month + 1] = 0;
    }

    billings.forEach((billing) => {
      const month = new Date(billing.paymentDate).getMonth() + 1;
      monthlyRevenue[month] += billing.amount;
    });

    const totalRevenue = billings.reduce((sum, bill) => sum + bill.amount, 0);
    const totalOrders = billings.length;

    res.status(200).json({
      success: true,
      year: parseInt(year),
      totalRevenue,
      totalOrders,
      monthlyData: Object.keys(monthlyRevenue).map((month) => ({
        month: parseInt(month),
        revenue: monthlyRevenue[month],
        orders: billings.filter(
          (b) => new Date(b.paymentDate).getMonth() + 1 === parseInt(month)
        ).length,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching revenue data',
      error: error.message,
    });
  }
};

// @desc    Get product statistics
// @route   GET /api/admin/products/stats
// @access  Private/Admin
exports.getProductStats = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    const subscriptions = await Subscription.find({ status: 'active' }).populate('product');
    const deliveries = await Delivery.find({ status: 'delivered' }).populate('product');

    // Calculate stats for each product
    const productStats = products.map((product) => {
      const productSubscriptions = subscriptions.filter(
        (sub) => sub.product._id.toString() === product._id.toString()
      );
      const productDeliveries = deliveries.filter(
        (del) => del.product._id.toString() === product._id.toString()
      );

      const totalRevenue = productDeliveries.reduce((sum, del) => sum + del.amount, 0);

      return {
        product: {
          id: product._id,
          name: product.name,
          category: product.category,
        },
        stats: {
          activeSubscriptions: productSubscriptions.length,
          totalDeliveries: productDeliveries.length,
          totalRevenue,
          stock: product.stock,
        },
      };
    });

    const totalRevenue = deliveries.reduce((sum, del) => sum + del.amount, 0);

    res.status(200).json({
      success: true,
      summary: {
        totalProducts: products.length,
        totalActiveSubscriptions: subscriptions.length,
        totalDeliveries: deliveries.length,
        totalRevenue,
      },
      productStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product statistics',
      error: error.message,
    });
  }
};

// @desc    Get subscription metrics
// @route   GET /api/admin/subscriptions/monthly
// @access  Private/Admin
exports.getSubscriptionMetrics = async (req, res) => {
  try {
    const { year = new Date().getFullYear(), month } = req.query;
    const startDate = new Date(year, month ? month - 1 : 0, 1);
    const endDate = month
      ? new Date(year, month, 0, 23, 59, 59)
      : new Date(year, 11, 31, 23, 59, 59);

    const subscriptions = await Subscription.find({
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    }).populate('product');

    const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });
    const pausedSubscriptions = await Subscription.countDocuments({ status: 'paused' });
    const cancelledSubscriptions = await Subscription.countDocuments({ status: 'cancelled' });

    // Group by schedule type
    const scheduleStats = {
      daily: subscriptions.filter((s) => s.schedule === 'daily').length,
      alternate: subscriptions.filter((s) => s.schedule === 'alternate').length,
      custom: subscriptions.filter((s) => s.schedule === 'custom').length,
    };

    // Group by product
    const productStats = {};
    subscriptions.forEach((sub) => {
      const productName = sub.product.name;
      if (!productStats[productName]) {
        productStats[productName] = 0;
      }
      productStats[productName]++;
    });

    res.status(200).json({
      success: true,
      period: {
        year: parseInt(year),
        month: month ? parseInt(month) : null,
      },
      summary: {
        total: subscriptions.length,
        active: activeSubscriptions,
        paused: pausedSubscriptions,
        cancelled: cancelledSubscriptions,
      },
      scheduleStats,
      productStats: Object.keys(productStats).map((product) => ({
        product,
        count: productStats[product],
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription metrics',
      error: error.message,
    });
  }
};

// @desc    Create a delivery boy account
// @route   POST /api/admin/delivery-boys
// @access  Private/Admin
exports.createDeliveryBoy = async (req, res) => {
  try {
    const { phoneNumber, name, vehicleNumber, licenseNumber, address } = req.body;

    if (!phoneNumber || !name) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and name are required',
      });
    }

    // Verify OTP
    // const { verifyOTP } = require('../config/otpService');
    // const verification = verifyOTP(phoneNumber, otp);
    // if (!verification.valid) {
    //   return res.status(400).json({
    //     success: false,
    //     message: verification.message,
    //   });
    // }

    // Check if delivery boy already exists
    const existing = await User.findOne({ phoneNumber });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Delivery boy already exists with this phone number',
      });
    }

    // Create delivery boy user
    const deliveryBoy = await User.create({
      phoneNumber,
      name,
      role: 'delivery_boy',
      vehicleNumber,
      licenseNumber,
      addresses: address ? [address] : [],
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Delivery boy created successfully',
      data: {
        id: deliveryBoy._id,
        phoneNumber: deliveryBoy.phoneNumber,
        name: deliveryBoy.name,
        role: deliveryBoy.role,
        vehicleNumber: deliveryBoy.vehicleNumber,
        licenseNumber: deliveryBoy.licenseNumber,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating delivery boy',
      error: error.message,
    });
  }
};

