const admin = require('../config/firebase');
const Device = require('../models/Device');
const Notification = require('../models/Notification');

/**
 * Send push notification to a user
 * @param {String} userId - User ID
 * @param {String} title - Notification title
 * @param {String} body - Notification body
 * @param {Object} data - Additional data payload
 * @param {String} type - Notification type
 * @param {String} relatedId - Related entity ID
 */
const sendPushNotification = async (userId, title, body, data = {}, type = 'general', relatedId = null) => {
  try {
    if (!admin) {
      console.warn('Firebase not initialized. Skipping push notification.');
      return { success: false, message: 'Firebase not initialized' };
    }

    // Get all active devices for the user
    const devices = await Device.find({ user: userId, isActive: true });
    
    if (devices.length === 0) {
      return { success: false, message: 'No active devices found for user' };
    }

    const tokens = devices.map(device => device.fcmToken);

    // Create notification payload
    const message = {
      notification: {
        title,
        body,
      },
      data: {
        type,
        ...(relatedId && { relatedId: relatedId.toString() }),
        ...Object.keys(data).reduce((acc, key) => {
          acc[key] = String(data[key]);
          return acc;
        }, {}),
      },
      tokens,
    };

    // Send notification
    const response = await admin.messaging().sendEachForMulticast(message);

    // Handle failed tokens
    const failedTokens = [];
    response.responses.forEach((resp, idx) => {
      if (!resp.success) {
        failedTokens.push(tokens[idx]);
        console.error(`Failed to send notification to token ${tokens[idx]}:`, resp.error);
      }
    });

    // Remove failed tokens
    if (failedTokens.length > 0) {
      await Device.updateMany(
        { fcmToken: { $in: failedTokens } },
        { isActive: false }
      );
    }

    // Create notification record in database
    await Notification.create({
      user: userId,
      title,
      message: body,
      type,
      relatedId,
    });

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error) {
    console.error('Error sending push notification:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Send push notification to multiple users
 * @param {Array} userIds - Array of User IDs
 * @param {String} title - Notification title
 * @param {String} body - Notification body
 * @param {Object} data - Additional data payload
 */
const sendBulkPushNotification = async (userIds, title, body, data = {}) => {
  const results = [];
  for (const userId of userIds) {
    const result = await sendPushNotification(userId, title, body, data);
    results.push({ userId, ...result });
  }
  return results;
};

module.exports = {
  sendPushNotification,
  sendBulkPushNotification,
};

