const Delivery = require('../models/Delivery');
const Subscription = require('../models/Subscription');
const Notification = require('../models/Notification');
const { validationResult } = require('express-validator');

// Helper function to calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  return distance;
};

// ==================== CUSTOMER ROUTES ====================

// @desc    Get today's delivery status
// @route   GET /api/delivery/today
// @access  Private
exports.getTodayDelivery = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const deliveries = await Delivery.find({
      user: req.user.id,
      scheduledDate: {
        $gte: today,
        $lt: tomorrow,
      },
    })
      .populate('product')
      .populate('deliveryBoy', 'name phoneNumber')
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching today\'s deliveries',
      error: error.message,
    });
  }
};

// @desc    Get delivery history
// @route   GET /api/delivery/history
// @access  Private
exports.getDeliveryHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    const deliveries = await Delivery.find(query)
      .populate('product')
      .populate('deliveryBoy', 'name phoneNumber')
      .sort({ scheduledDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Delivery.countDocuments(query);

    res.status(200).json({
      success: true,
      count: deliveries.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: deliveries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching delivery history',
      error: error.message,
    });
  }
};

// @desc    Get CCTV video proof
// @route   GET /api/delivery/cctv/:deliveryId
// @access  Private
exports.getCCTVVideo = async (req, res) => {
  try {
    const delivery = await Delivery.findOne({
      _id: req.params.deliveryId,
      user: req.user.id,
    });

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    if (!delivery.cctvVideo) {
      return res.status(404).json({
        success: false,
        message: 'CCTV video not available for this delivery',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        cctvVideo: delivery.cctvVideo,
        deliveryId: delivery._id,
        deliveredDate: delivery.deliveredDate,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching CCTV video',
      error: error.message,
    });
  }
};

// ==================== DELIVERY BOY ROUTES ====================

// @desc    Delivery boy login
// @route   POST /api/delivery/login
// @access  Public
exports.deliveryBoyLogin = async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    // For delivery boy login, use the same OTP verification
    const User = require('../models/User');
    const { verifyOTP } = require('../config/otpService');
    const jwt = require('jsonwebtoken');

    const verification = verifyOTP(phoneNumber, otp);
    if (!verification.valid) {
      return res.status(400).json({
        success: false,
        message: verification.message,
      });
    }

    let user = await User.findOne({ phoneNumber, role: 'delivery_boy', isDeleted: false });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Delivery boy not found',
      });
    }

    // Generate tokens
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
    const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
    });

    if (!user.refreshTokens) {
      user.refreshTokens = [];
    }
    user.refreshTokens.push(refreshToken);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message,
    });
  }
};

// @desc    Get today's assigned deliveries
// @route   GET /api/delivery/list/today
// @access  Private/Delivery Boy
exports.getTodayAssignedDeliveries = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const deliveries = await Delivery.find({
      deliveryBoy: req.user.id,
      scheduledDate: {
        $gte: today,
        $lt: tomorrow,
      },
      status: { $in: ['pending', 'assigned', 'in_transit'] },
    })
      .populate('user', 'name phoneNumber')
      .populate('product')
      .populate('subscription')
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching assigned deliveries',
      error: error.message,
    });
  }
};

// @desc    Mark delivery as delivered
// @route   PATCH /api/delivery/mark-delivered/:id
// @access  Private/Delivery Boy
exports.markDelivered = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const delivery = await Delivery.findOne({
      _id: req.params.id,
      deliveryBoy: req.user.id,
    });

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found or not assigned to you',
      });
    }

    const { latitude, longitude, address, deliveryProof } = req.body;

    delivery.status = 'delivered';
    delivery.deliveredDate = new Date();
    // delivery.paymentStatus = 'paid'; // Assuming cash on delivery
    // delivery.paymentMethod = 'cash';

    if (latitude && longitude) {
      delivery.location = {
        latitude,
        longitude,
        address: address || delivery.location?.address,
      };
    }

    if (deliveryProof) {
      delivery.deliveryProof = deliveryProof;
    }

    if (req.file) {
      delivery.deliveryProof = req.file.path;
    }

    await delivery.save();

    // Send push notification
    const { sendPushNotification } = require('../services/notificationService');
    await sendPushNotification(
      delivery.user,
      'Delivery Completed',
      'Your delivery has been completed successfully',
      { deliveryId: delivery._id.toString() },
      'delivery',
      delivery._id
    );

    // Send email notification
    // const User = require('../models/User');
    // const Product = require('../models/Product');
    // const user = await User.findById(delivery.user);
    // const product = await Product.findById(delivery.product);
    // if (user && user.email) {
    //   const { sendDeliveryNotificationEmail } = require('../services/emailService');
    //   sendDeliveryNotificationEmail(user.email, user.name, {
    //     status: 'completed',
    //     productName: product ? product.name : 'Product',
    //     date: delivery.deliveredDate.toDateString(),
    //     message: 'Your delivery has been completed successfully',
    //   }).catch(console.error);
    // }

    res.status(200).json({
      success: true,
      message: 'Delivery marked as completed',
      data: delivery,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error marking delivery as completed',
      error: error.message,
    });
  }
};

// @desc    Mark delivery as failed
// @route   PATCH /api/delivery/mark-failed/:id
// @access  Private/Delivery Boy
exports.markFailed = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const delivery = await Delivery.findOne({
      _id: req.params.id,
      deliveryBoy: req.user.id,
    });

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found or not assigned to you',
      });
    }

    const { failureReason, failureNotes } = req.body;

    delivery.status = 'failed';
    delivery.failureReason = failureReason;
    delivery.failureNotes = failureNotes;

    await delivery.save();

    // Send push notification
    const { sendPushNotification } = require('../services/notificationService');
    await sendPushNotification(
      delivery.user,
      'Delivery Failed',
      `Your delivery failed: ${failureReason}. ${failureNotes || ''}`,
      { deliveryId: delivery._id.toString() },
      'delivery',
      delivery._id
    );

    // Send email notification
    // const User = require('../models/User');
    // const Product = require('../models/Product');
    // const user = await User.findById(delivery.user);
    // const product = await Product.findById(delivery.product);
    // if (user && user.email) {
    //   const { sendDeliveryNotificationEmail } = require('../services/emailService');
    //   sendDeliveryNotificationEmail(user.email, user.name, {
    //     status: 'failed',
    //     productName: product ? product.name : 'Product',
    //     date: new Date().toDateString(),
    //     message: `Delivery failed: ${failureReason}. ${failureNotes || ''}`,
    //   }).catch(console.error);
    // }

    res.status(200).json({
      success: true,
      message: 'Delivery marked as failed',
      data: delivery,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error marking delivery as failed',
      error: error.message,
    });
  }
};

// ==================== ADMIN ROUTES ====================

// @desc    Get optimized routes
// @route   GET /api/admin/delivery/routes
// @access  Private/Admin
exports.getOptimizedRoutes = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Group deliveries by area/pincode
    const deliveries = await Delivery.find({
      scheduledDate: {
        $gte: targetDate,
        $lt: nextDay,
      },
      status: { $in: ['pending', 'assigned'] },
    })
      .populate('user', 'addresses')
      .populate('product')
      .populate('subscription');

    // Simple grouping by pincode (you can implement more sophisticated routing)
    const routesByArea = {};
    deliveries.forEach((delivery) => {
      const pincode = delivery.subscription?.address?.pincode || 'unknown';
      if (!routesByArea[pincode]) {
        routesByArea[pincode] = [];
      }
      routesByArea[pincode].push(delivery);
    });

    res.status(200).json({
      success: true,
      date: targetDate,
      routes: routesByArea,
      totalDeliveries: deliveries.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching routes',
      error: error.message,
    });
  }
};

// @desc    Reassign delivery and set permanent assignment for user
// @route   PUT /api/admin/delivery/reassign/:id
// @access  Private/Admin
exports.reassignDelivery = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { deliveryBoyId } = req.body;
    const User = require('../models/User');

    // Verify delivery boy exists
    const deliveryBoy = await User.findById(deliveryBoyId);
    if (!deliveryBoy || deliveryBoy.role !== 'delivery_boy') {
      return res.status(400).json({
        success: false,
        message: 'Invalid delivery boy',
      });
    }

    const delivery = await Delivery.findById(req.params.id).populate('user');
    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    const userId = delivery.user._id || delivery.user;

    // Set permanent assignment for the user
    await User.findByIdAndUpdate(userId, { assignedDeliveryBoy: deliveryBoyId });

    // Update all pending and assigned deliveries for this user
    await Delivery.updateMany(
      {
        user: userId,
        status: { $in: ['pending', 'assigned'] },
      },
      {
        deliveryBoy: deliveryBoyId,
        status: 'assigned',
      }
    );

    // Create notification for delivery boy
    await Notification.create({
      user: deliveryBoyId,
      title: 'New Delivery Assigned',
      message: `You have been assigned deliveries for a customer`,
      type: 'delivery',
      relatedId: delivery._id,
    });

    res.status(200).json({
      success: true,
      message: 'Delivery reassigned successfully. All current and future deliveries for this user will be assigned to this delivery boy.',
      data: {
        deliveryBoy: {
          id: deliveryBoy._id,
          name: deliveryBoy.name,
          phoneNumber: deliveryBoy.phoneNumber,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reassigning delivery',
      error: error.message,
    });
  }
};

// @desc    Assign pending deliveries to nearest delivery boys
// @route   POST /api/admin/delivery/assign
// @access  Private/Admin
exports.assignDeliveries = async (req, res) => {
  try {
    const User = require('../models/User');

    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get all pending deliveries for today with user populated
    const pendingDeliveries = await Delivery.find({
      scheduledDate: { $gte: today, $lt: tomorrow },
      status: 'pending',
    }).populate('user', 'addresses assignedDeliveryBoy');

    if (pendingDeliveries.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No pending deliveries to assign',
      });
    }

    // Get all active delivery boys with their addresses
    const deliveryBoys = await User.find({
      role: 'delivery_boy',
      isActive: true,
      isDeleted: false,
    }).select('name phoneNumber addresses');

    if (deliveryBoys.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active delivery boys available',
      });
    }

    let assignedCount = 0;

    for (const delivery of pendingDeliveries) {
      let assignedBoy = null;

      // Check if user has a permanently assigned delivery boy
      if (delivery.user.assignedDeliveryBoy) {
        assignedBoy = deliveryBoys.find(boy => boy._id.toString() === delivery.user.assignedDeliveryBoy.toString());
      }

      if (!assignedBoy) {
        // Get delivery location
        const deliveryLat = delivery.location?.latitude;
        const deliveryLon = delivery.location?.longitude;

        if (!deliveryLat || !deliveryLon) {
          // If no location, skip
          continue;
        }

        // Find nearest delivery boy
        let nearestBoy = null;
        let minDistance = Infinity;

        for (const boy of deliveryBoys) {
          // Find the closest address of the delivery boy
          for (const address of boy.addresses) {
            if (address.coordinates?.latitude && address.coordinates?.longitude) {
              const distance = calculateDistance(
                deliveryLat, deliveryLon,
                address.coordinates.latitude, address.coordinates.longitude
              );
              if (distance < minDistance) {
                minDistance = distance;
                nearestBoy = boy;
              }
            }
          }
        }

        assignedBoy = nearestBoy;
      }

      if (assignedBoy) {
        // Assign delivery to the boy
        delivery.deliveryBoy = assignedBoy._id;
        delivery.status = 'assigned';
        await delivery.save();

        // Create notification
        await Notification.create({
          user: assignedBoy._id,
          title: 'New Delivery Assigned',
          message: `You have been assigned a new delivery`,
          type: 'delivery',
          relatedId: delivery._id,
        });

        assignedCount++;
      }
    }

    res.status(200).json({
      success: true,
      message: `${assignedCount} deliveries assigned successfully`,
      data: {
        totalPending: pendingDeliveries.length,
        assigned: assignedCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error assigning deliveries',
      error: error.message,
    });
  }
};

