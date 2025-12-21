const axios = require('axios');
const OTP = require('../models/OTP');

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via 2Factor
const sendOTP = async (phoneNumber) => {
  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + process.env.OTP_EXPIRE_MINUTES   * 60 * 1000);

  try {
    // Delete any existing OTP for this phone number
    await OTP.deleteMany({ phoneNumber });

    // Store OTP in database
    await OTP.create({
      phoneNumber,
      otp,
      expiresAt,
      attempts: 0,
    });

    // Send via 2Factor if API key is configured
    if (process.env.TWOFACTOR_API_KEY) {
      try {
        // Format phone number with +91 prefix if not present
        // const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber.replace(/^91/, '')}`;

        // const url = `https://2factor.in/API/V1/${process.env.TWOFACTOR_API_KEY}/SMS/${formattedPhone}/${otp}/DRP`;

        // const response = await axios.get(url);

        // // 2Factor API typically returns success status
        // if (response.data && response.data.Status !== 'Success') {
        //   throw new Error('Failed to send OTP via 2Factor');
        // }
      } catch (error) {
        console.error('2Factor error:', error.response?.data || error.message);
        // For development, log OTP to console
        console.log(`OTP for ${phoneNumber}: ${otp}`);
      }
    } else {
      // Development mode - log OTP to console
      console.log(`\n=== OTP for ${phoneNumber} ===`);
      console.log(`OTP: ${otp}`);
      console.log(`Expires at: ${expiresAt}\n`);
    }

    return { otp, expiresAt };
  } catch (error) {
    console.error('Error storing OTP:', error.message);
    throw new Error('Failed to send OTP');
  }
};

// Verify OTP
const verifyOTP = async (phoneNumber, providedOTP) => {
  try {
    const stored = await OTP.findOne({ phoneNumber });

    if (!stored) {
      return { valid: false, message: 'OTP not found or expired' };
    }

    if (new Date() > stored.expiresAt) {
      await OTP.deleteOne({ _id: stored._id });
      return { valid: false, message: 'OTP expired' };
    }

    if (stored.attempts >= 3) {
      await OTP.deleteOne({ _id: stored._id });
      return { valid: false, message: 'Too many attempts. Please request a new OTP' };
    }

    // Increment attempts
    stored.attempts += 1;
    await stored.save();

    if (stored.otp !== providedOTP) {
      return { valid: false, message: 'Invalid OTP' };
    }

    // OTP verified successfully - delete it
    await OTP.deleteOne({ _id: stored._id });
    return { valid: true, message: 'OTP verified' };
  } catch (error) {
    console.error('Error verifying OTP:', error.message);
    return { valid: false, message: 'Error verifying OTP' };
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
};

