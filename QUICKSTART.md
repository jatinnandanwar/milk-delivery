# Quick Start Guide

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Cloudinary account (for file storage)
- 2Factor account (for OTP - optional, can use console logs in development)

## Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   - MongoDB connection string
   - JWT secrets (generate strong random strings)
   - Cloudinary credentials
   - 2Factor API key (optional for development)

3. **Start MongoDB**
   Make sure MongoDB is running on your system or use MongoDB Atlas connection string.

4. **Create Admin User** (Optional)
   ```bash
   node scripts/createAdmin.js +1234567890 "Admin Name"
   ```

5. **Create Delivery Boy** (Optional)
   ```bash
   node scripts/createDeliveryBoy.js +1234567890 "Delivery Boy Name" "VEH123" "LIC123"
   ```

6. **Start the Server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

## Testing the API

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

### 2. Request OTP
```bash
curl -X POST http://localhost:5000/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

Check console for OTP (in development mode without 2Factor).

### 3. Verify OTP and Login
```bash
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "otp": "123456", "name": "John Doe"}'
```

Save the `token` from response for authenticated requests.

### 4. Get Products
```bash
curl http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## API Base URL

- Development: `http://localhost:5000/api`
- Production: Update `PORT` in `.env` or set environment variable

## Important Notes

1. **OTP in Development**: Without 2Factor configured, OTPs will be logged to console.
2. **File Uploads**: Product images and delivery proofs are uploaded to Cloudinary.
3. **Roles**: 
   - `customer` - Default role for new users
   - `admin` - Full access (create via script)
   - `delivery_boy` - Can view and update deliveries (create via script)

## Common Issues

1. **MongoDB Connection Error**: Check MongoDB is running and connection string is correct.
2. **Cloudinary Upload Error**: Verify Cloudinary credentials in `.env`.
3. **JWT Error**: Ensure JWT_SECRET is set in `.env`.

## Next Steps

- Set up your frontend application
- Configure 2Factor for production OTP
- Set up proper error monitoring
- Configure CORS for your frontend domain
- Set up SSL/HTTPS for production

