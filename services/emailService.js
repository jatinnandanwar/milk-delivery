const nodemailer = require('nodemailer');

// Create reusable transporter object using SMTP transport
let transporter = null;

const initializeEmailService = () => {
  // Check if email configuration is provided
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('Email service not configured. Email notifications will be disabled.');
    return null;
  }

  try {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    console.log('Email service initialized successfully');
    return transporter;
  } catch (error) {
    console.error('Error initializing email service:', error.message);
    return null;
  }
};

// Initialize email service on module load
initializeEmailService();

/**
 * Send email
 * @param {String} to - Recipient email address
 * @param {String} subject - Email subject
 * @param {String} html - Email HTML content
 * @param {String} text - Email plain text content (optional)
 */
const sendEmail = async (to, subject, html, text = null) => {
  try {
    if (!transporter) {
      console.warn('Email service not initialized. Skipping email.');
      return { success: false, message: 'Email service not configured' };
    }

    const mailOptions = {
      from: `"Milk Delivery" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      ...(text && { text }),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Send welcome email
 */
const sendWelcomeEmail = async (to, name) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Milk Delivery!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Thank you for joining our milk delivery service. We're excited to have you on board!</p>
          <p>You can now:</p>
          <ul>
            <li>Browse our fresh milk products</li>
            <li>Create subscriptions for daily delivery</li>
            <li>Track your deliveries in real-time</li>
            <li>Manage your orders and payments</li>
          </ul>
          <p>If you have any questions, feel free to contact our support team.</p>
          <p>Best regards,<br>The Milk Delivery Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Milk Delivery. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(to, 'Welcome to Milk Delivery!', html);
};

/**
 * Send order confirmation email
 */
const sendOrderConfirmationEmail = async (to, name, orderDetails) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .order-details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Order Confirmed!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Your subscription has been confirmed successfully!</p>
          <div class="order-details">
            <h3>Order Details:</h3>
            <p><strong>Product:</strong> ${orderDetails.productName}</p>
            <p><strong>Schedule:</strong> ${orderDetails.schedule}</p>
            <p><strong>Start Date:</strong> ${orderDetails.startDate}</p>
            <p><strong>Amount:</strong> ₹${orderDetails.amount}</p>
          </div>
          <p>We'll notify you when your delivery is on the way.</p>
          <p>Thank you for choosing Milk Delivery!</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Milk Delivery. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(to, 'Order Confirmation - Milk Delivery', html);
};

/**
 * Send delivery notification email
 */
const sendDeliveryNotificationEmail = async (to, name, deliveryDetails) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2196F3; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .delivery-info { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Delivery Update</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Your delivery status has been updated:</p>
          <div class="delivery-info">
            <p><strong>Status:</strong> ${deliveryDetails.status}</p>
            <p><strong>Product:</strong> ${deliveryDetails.productName}</p>
            <p><strong>Date:</strong> ${deliveryDetails.date}</p>
            ${deliveryDetails.message ? `<p><strong>Message:</strong> ${deliveryDetails.message}</p>` : ''}
          </div>
          <p>Thank you for choosing Milk Delivery!</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Milk Delivery. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(to, `Delivery ${deliveryDetails.status} - Milk Delivery`, html);
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail,
  sendDeliveryNotificationEmail,
};

