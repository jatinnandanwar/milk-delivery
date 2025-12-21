# Milk Delivery API

A comprehensive REST API for a milk delivery application built with Node.js, Express, MongoDB, and Cloudinary.

## Features

- ✅ User Authentication & Onboarding (OTP-based)
- ✅ Role-based Access Control (Admin, Customer, Delivery Boy)
- ✅ Product & Pricing Management
- ✅ Subscription Management (Daily/Alternate/Custom Schedule)
- ✅ Delivery Management
- ✅ Payment & Billing
- ✅ Order Updates & Notifications
- ✅ CCTV & Delivery Tracking
- ✅ Admin Portal APIs
- ✅ Firebase Push Notifications
- ✅ Email Notifications (Nodemailer)
- ✅ Device Registration for Push Notifications

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Storage**: Cloudinary
- **Authentication**: JWT (Access & Refresh Tokens)
- **OTP Service**: 2Factor
- **Push Notifications**: Firebase Cloud Messaging (FCM)
- **Email Service**: Nodemailer (SMTP)

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
   - MongoDB connection string
   - JWT secrets
   - Cloudinary credentials
   - 2Factor API key (for OTP)
   - Firebase service account key (for push notifications)
   - SMTP credentials (for email notifications)

5. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/request-otp` - Send OTP to mobile (returns isNewUser flag)
- `POST /api/auth/verify-otp` - Verify OTP and login/register automatically
- `GET /api/auth/me` - Get current authenticated user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `DELETE /api/auth/delete-account` - Soft delete user account

### User Profile
- `GET /api/user` - Get user profile
- `PUT /api/user` - Update user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Subscriptions/Orders
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions` - Get user subscriptions
- `GET /api/subscriptions/:id` - Get subscription details
- `PUT /api/subscriptions/:id` - Edit subscription
- `PATCH /api/subscriptions/:id/pause` - Pause subscription
- `PATCH /api/subscriptions/:id/resume` - Resume subscription

### Delivery
**Customer:**
- `GET /api/delivery/today` - Get today's delivery status
- `GET /api/delivery/history` - Get delivery history
- `GET /api/delivery/cctv/:deliveryId` - Get CCTV video proof

**Delivery Boy:**
- `POST /api/delivery/login` - Delivery partner login
- `GET /api/delivery/list/today` - Get assigned deliveries
- `PATCH /api/delivery/mark-delivered/:id` - Mark delivery as completed
- `PATCH /api/delivery/mark-failed/:id` - Mark delivery as failed

**Admin:**
- `GET /api/admin/delivery/routes` - Get optimized routes
- `PUT /api/admin/delivery/reassign/:id` - Reassign delivery

### Device Registration (Push Notifications)
- `POST /api/device/register` - Register device for push notifications
- `GET /api/device` - Get user's registered devices
- `DELETE /api/device/unregister/:deviceId` - Unregister device

### Notifications
- `GET /api/notifications` - Get all notifications
- `PATCH /api/notifications/read/:id` - Mark notification as read
- `DELETE /api/notifications/clear` - Clear all notifications

### Admin Dashboard
- `GET /api/admin/users` - Get all users
- `GET /api/admin/revenue/monthly` - Get monthly revenue
- `GET /api/admin/user/:id` - Get user details with orders
- `GET /api/admin/products/stats` - Get product statistics
- `GET /api/admin/subscriptions/monthly` - Get subscription metrics

## User Roles

1. **Admin**: Full access to all endpoints
2. **Customer**: Can manage subscriptions, view deliveries, products
3. **Delivery Boy**: Can view assigned deliveries and update delivery status

## Environment Variables

See `.env.example` for all required environment variables.

## License

ISC

