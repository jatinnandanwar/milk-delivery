const Device = require('../models/Device');
const { validationResult } = require('express-validator');

// @desc    Register device for push notifications
// @route   POST /api/device/register
// @access  Private
exports.registerDevice = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { fcmToken, deviceId, deviceType, deviceName } = req.body;

    // Check if device already exists
    let device = await Device.findOne({ fcmToken });

    if (device) {
      // Update existing device
      device.user = req.user.id;
      device.deviceId = deviceId;
      device.deviceType = deviceType || 'android';
      device.deviceName = deviceName;
      device.isActive = true;
      await device.save();
    } else {
      // Create new device
      device = await Device.create({
        user: req.user.id,
        fcmToken,
        deviceId,
        deviceType: deviceType || 'android',
        deviceName,
        isActive: true,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Device registered successfully',
      data: device,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering device',
      error: error.message,
    });
  }
};

// @desc    Unregister device
// @route   DELETE /api/device/unregister/:deviceId
// @access  Private
exports.unregisterDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;

    const device = await Device.findOne({
      deviceId,
      user: req.user.id,
    });

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found',
      });
    }

    device.isActive = false;
    await device.save();

    res.status(200).json({
      success: true,
      message: 'Device unregistered successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error unregistering device',
      error: error.message,
    });
  }
};

// @desc    Get user devices
// @route   GET /api/device
// @access  Private
exports.getDevices = async (req, res) => {
  try {
    const devices = await Device.find({
      user: req.user.id,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: devices.length,
      data: devices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching devices',
      error: error.message,
    });
  }
};

