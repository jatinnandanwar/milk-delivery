const twilio = require('twilio');

// For development/testing, you can use a simple in-memory OTP store
// In production, use Redis or database
const otpStore = new Map();

const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via Twilio
const sendOTP = async (phoneNumber) => {
  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + process.env.OTP_EXPIRE_MINUTES * 60 * 1000);

  // Store OTP
  otpStore.set(phoneNumber, {
    otp,
    expiresAt,
    attempts: 0,
  });

  // Send via Twilio if configured
  if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
    try {
      await twilioClient.messages.create({
        body: `Your milk delivery OTP is: ${otp}. Valid for ${process.env.OTP_EXPIRE_MINUTES} minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber,
      });
    } catch (error) {
      console.error('Twilio error:', error);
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
};

// Verify OTP
const verifyOTP = (phoneNumber, providedOTP) => {
  const stored = otpStore.get(phoneNumber);

  if (!stored) {
    return { valid: false, message: 'OTP not found or expired' };
  }

  if (new Date() > stored.expiresAt) {
    otpStore.delete(phoneNumber);
    return { valid: false, message: 'OTP expired' };
  }

  if (stored.attempts >= 3) {
    otpStore.delete(phoneNumber);
    return { valid: false, message: 'Too many attempts. Please request a new OTP' };
  }

  stored.attempts += 1;

  if (stored.otp !== providedOTP) {
    return { valid: false, message: 'Invalid OTP' };
  }

  // OTP verified successfully
  otpStore.delete(phoneNumber);
  return { valid: true, message: 'OTP verified' };
};

// Clean up expired OTPs
setInterval(() => {
  for (const [phone, data] of otpStore.entries()) {
    if (new Date() > data.expiresAt) {
      otpStore.delete(phone);
    }
  }
}, 60000); // Clean every minute

module.exports = {
  sendOTP,
  verifyOTP,
};

