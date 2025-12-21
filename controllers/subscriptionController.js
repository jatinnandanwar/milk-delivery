const Subscription = require('../models/Subscription');
const Delivery = require('../models/Delivery');
const Product = require('../models/Product');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { validationResult } = require('express-validator');

// Helper function to generate delivery dates based on schedule
const generateDeliveryDates = (schedule, customDays, startDate, endDate) => {
  const dates = [];
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : null;
  let current = new Date(start);

  if (schedule === 'daily') {
    while (!end || current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
  } else if (schedule === 'alternate') {
    while (!end || current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 2);
    }
  } else if (schedule === 'custom' && customDays && customDays.length > 0) {
    const daysOfWeek = customDays.map((d) => parseInt(d));
    const maxIterations = end ? Math.ceil((end - start) / (1000 * 60 * 60 * 24)) : 365;
    let iteration = 0;

    while (iteration < maxIterations && (!end || current <= end)) {
      const dayOfWeek = current.getDay();
      if (daysOfWeek.includes(dayOfWeek)) {
        dates.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
      iteration++;
    }
  }

  return dates;
};

// @desc    Create subscription
// @route   POST /api/subscriptions
// @access  Private
exports.createSubscription = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { product, variant, quantity, schedule, customDays, startDate, endDate, address } =
      req.body;

    // Get user details
    const user = await User.findById(req.user.id).select('addresses assignedDeliveryBoy');

    // Get product details
    const productDoc = await Product.findById(product);
    if (!productDoc || !productDoc.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or inactive',
      });
    }

    // Find variant
    const variantData = productDoc.variants.find(
      (v) => v.quantity === variant.quantity && v.unit === variant.unit
    );

    if (!variantData || !variantData.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected variant is not available',
      });
    }

    // Get user address if not provided
    let deliveryAddress = address;
    if (!deliveryAddress) {
      const defaultAddress = user.addresses.find((addr) => addr.isDefault);
      if (!defaultAddress) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a delivery address or set a default address',
        });
      }
      deliveryAddress = defaultAddress;
    }

    // Create subscription
    const subscription = await Subscription.create({
      user: req.user.id,
      product,
      variant: {
        quantity: variantData.quantity,
        unit: variantData.unit,
        price: variantData.price,
      },
      quantity: quantity || 1,
      schedule,
      customDays: schedule === 'custom' ? customDays : [],
      startDate,
      endDate,
      address: deliveryAddress,
      totalAmount: variantData.price * (quantity || 1),
    });

    // Generate delivery dates and create delivery records
    const deliveryDates = generateDeliveryDates(schedule, customDays, startDate, endDate);

    const deliveries = deliveryDates.map((date) => ({
      subscription: subscription._id,
      user: req.user.id,
      product,
      scheduledDate: date,
      amount: variantData.price * (quantity || 1),
      status: user.assignedDeliveryBoy ? 'assigned' : 'pending',
      deliveryBoy: user.assignedDeliveryBoy || undefined,
      location: {
        latitude: deliveryAddress.coordinates?.latitude,
        longitude: deliveryAddress.coordinates?.longitude,
        address: `${deliveryAddress.addressLine1}, ${deliveryAddress.city}, ${deliveryAddress.state} ${deliveryAddress.pincode}`,
      },
    }));

    await Delivery.insertMany(deliveries);

    // If user has assigned delivery boy, notify them
    if (user.assignedDeliveryBoy) {
      await Notification.create({
        user: user.assignedDeliveryBoy,
        title: 'New Deliveries Assigned',
        message: `New deliveries have been assigned to you`,
        type: 'delivery',
        relatedId: subscription._id,
      });
    }

    // Send push notification
    // const { sendPushNotification } = require('../services/notificationService');
    // await sendPushNotification(
    //   req.user.id,
    //   'Subscription Created',
    //   `Your ${productDoc.name} subscription has been created successfully`,
    //   { subscriptionId: subscription._id.toString() },
    //   'subscription',
    //   subscription._id
    // );

    // Send email notification
    // const User = require('../models/User');
    // const user = await User.findById(req.user.id);
    // if (user && user.email) {
    //   const { sendOrderConfirmationEmail } = require('../services/emailService');
    //   sendOrderConfirmationEmail(user.email, user.name, {
    //     productName: productDoc.name,
    //     schedule,
    //     startDate: startDate.toDateString(),
    //     amount: subscription.totalAmount,
    //   }).catch(console.error);
    // }

    res.status(201).json({
      success: true,
      message: 'Subscription created successfully',
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating subscription',
      error: error.message,
    });
  }
};

// @desc    Get user subscriptions
// @route   GET /api/subscriptions
// @access  Private
exports.getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ user: req.user.id })
      .populate('product')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subscriptions',
      error: error.message,
    });
  }
};

// @desc    Get single subscription
// @route   GET /api/subscriptions/:id
// @access  Private
exports.getSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate('product');

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription',
      error: error.message,
    });
  }
};

// @desc    Update subscription
// @route   PUT /api/subscriptions/:id
// @access  Private
exports.updateSubscription = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    // Store old values to check for changes
    const oldSchedule = subscription.schedule;
    const oldCustomDays = subscription.customDays;

    // Update allowed fields
    const { quantity, address, schedule, customDays } = req.body;

    if (quantity) subscription.quantity = quantity;
    if (address) subscription.address = address;
    if (schedule) {
      subscription.schedule = schedule;
      subscription.customDays = schedule === 'custom' ? customDays || [] : [];
    }

    // Recalculate total amount
    subscription.totalAmount = subscription.variant.price * subscription.quantity;

    const updatedSubscription = await subscription.save();

    // If schedule changed, regenerate deliveries
    if (schedule && (schedule !== oldSchedule || JSON.stringify(customDays || []) !== JSON.stringify(oldCustomDays))) {
      // Delete future deliveries
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      await Delivery.deleteMany({
        subscription: subscription._id,
        scheduledDate: { $gte: today },
        status: { $in: ['pending', 'assigned'] }
      });

      // Generate new delivery dates
      const deliveryDates = generateDeliveryDates(schedule, customDays, subscription.startDate, subscription.endDate);

      // Get user for delivery boy
      const user = await User.findById(req.user.id).select('assignedDeliveryBoy');

      // Create new deliveries
      const deliveries = deliveryDates
        .filter(date => date >= today)
        .map((date) => ({
          subscription: subscription._id,
          user: req.user.id,
          product: subscription.product,
          scheduledDate: date,
          amount: subscription.variant.price * subscription.quantity,
          status: user.assignedDeliveryBoy ? 'assigned' : 'pending',
          deliveryBoy: user.assignedDeliveryBoy || undefined,
          location: {
            latitude: subscription.address.coordinates?.latitude,
            longitude: subscription.address.coordinates?.longitude,
            address: `${subscription.address.addressLine1}, ${subscription.address.city}, ${subscription.address.state} ${subscription.address.pincode}`,
          },
        }));

      if (deliveries.length > 0) {
        await Delivery.insertMany(deliveries);

        // Notify delivery boy if assigned
        if (user.assignedDeliveryBoy) {
          await Notification.create({
            user: user.assignedDeliveryBoy,
            title: 'Deliveries Updated',
            message: `Deliveries for subscription have been updated`,
            type: 'delivery',
            relatedId: subscription._id,
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Subscription updated successfully',
      data: updatedSubscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating subscription',
      error: error.message,
    });
  }
};

// @desc    Pause subscription
// @route   PATCH /api/subscriptions/:id/pause
// @access  Private
exports.pauseSubscription = async (req, res) => {
  try {
    const { pausedUntil } = req.body;
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    subscription.status = 'paused';
    subscription.pausedUntil = pausedUntil ? new Date(pausedUntil) : null;

    await subscription.save();

    // Cancel future deliveries
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await Delivery.updateMany(
      {
        subscription: subscription._id,
        scheduledDate: { $gte: today },
        status: { $in: ['pending', 'assigned'] }
      },
      { status: 'cancelled' }
    );

    res.status(200).json({
      success: true,
      message: 'Subscription paused successfully',
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error pausing subscription',
      error: error.message,
    });
  }
};

// @desc    Resume subscription
// @route   PATCH /api/subscriptions/:id/resume
// @access  Private
exports.resumeSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    subscription.status = 'active';
    subscription.pausedUntil = null;

    await subscription.save();

    // Reactivate cancelled deliveries
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get user for delivery boy assignment
    const user = await User.findById(req.user.id).select('assignedDeliveryBoy');

    await Delivery.updateMany(
      {
        subscription: subscription._id,
        scheduledDate: { $gte: today },
        status: 'cancelled'
      },
      {
        status: user.assignedDeliveryBoy ? 'assigned' : 'pending',
        deliveryBoy: user.assignedDeliveryBoy || undefined
      }
    );

    // Notify delivery boy if assigned
    if (user.assignedDeliveryBoy) {
      await Notification.create({
        user: user.assignedDeliveryBoy,
        title: 'Deliveries Resumed',
        message: `Deliveries for subscription have been resumed`,
        type: 'delivery',
        relatedId: subscription._id,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Subscription resumed successfully',
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resuming subscription',
      error: error.message,
    });
  }
};

