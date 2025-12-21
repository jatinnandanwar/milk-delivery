# Postman Collection Setup Guide

## Importing the Collection

1. **Open Postman**
2. Click **Import** button (top left)
3. Select the file: `Milk_Delivery_API.postman_collection.json`
4. Click **Import**

## Setting Up Environment Variables

The collection uses the following variables:

1. **base_url**: `http://localhost:5000` (or your server URL)
2. **access_token**: Will be set automatically after login
3. **refresh_token**: Will be set automatically after login
4. **admin_token**: Token for admin user
5. **delivery_boy_token**: Token for delivery boy user

### To Set Variables:

1. Click on the collection name
2. Go to **Variables** tab
3. Set `base_url` to your server URL
4. After logging in, copy the token from response and set it in variables

## Testing Flow

### 1. Authentication Flow

1. **Request OTP**
   - Endpoint: `POST /api/auth/request-otp`
   - Body: `{ "phoneNumber": "+1234567890" }`
   - Check console/logs for OTP (if 2Factor not configured)

2. **Verify OTP & Login**
   - Endpoint: `POST /api/auth/verify-otp`
   - Body: `{ "phoneNumber": "+1234567890", "otp": "123456", "name": "John Doe" }`
   - Copy `token` and `refreshToken` from response
   - Set `access_token` variable with the token value

### 2. Register Device (for Push Notifications)

1. **Register Device**
   - Endpoint: `POST /api/device/register`
   - Body: 
     ```json
     {
       "fcmToken": "your-fcm-token-from-mobile-app",
       "deviceId": "unique-device-id",
       "deviceType": "android",
       "deviceName": "Samsung Galaxy S21"
     }
     ```

### 3. Product Management (Admin Only)

1. **Create Product**
   - Endpoint: `POST /api/products`
   - Use form-data mode
   - Add image file in `image` field
   - Set `admin_token` variable first

### 4. Create Subscription

1. **Create Subscription**
   - Endpoint: `POST /api/subscriptions`
   - Body includes product ID, variant, schedule, dates
   - This will trigger push notification and email

### 5. Delivery Management

**Customer:**
- Get today's deliveries
- Get delivery history
- View CCTV video

**Delivery Boy:**
- Login with OTP
- Get assigned deliveries
- Mark delivery as delivered/failed

**Admin:**
- View optimized routes
- Reassign deliveries

## Tips

1. **Auto-save tokens**: You can add a test script in Postman to automatically save tokens:
   ```javascript
   if (pm.response.code === 200) {
       var jsonData = pm.response.json();
       if (jsonData.token) {
           pm.environment.set("access_token", jsonData.token);
       }
       if (jsonData.refreshToken) {
           pm.environment.set("refresh_token", jsonData.refreshToken);
       }
   }
   ```

2. **Use Environment**: Create a Postman Environment for different environments (dev, staging, production)

3. **Pre-request Scripts**: You can add scripts to automatically set Authorization header:
   ```javascript
   pm.request.headers.add({
       key: 'Authorization',
       value: 'Bearer ' + pm.environment.get('access_token')
   });
   ```

## Collection Structure

- **Authentication**: Login, logout, token refresh
- **User Profile**: Profile management, addresses
- **Products**: CRUD operations (Admin only)
- **Subscriptions**: Create, update, pause, resume
- **Delivery**: Customer, delivery boy, and admin endpoints
- **Device Registration**: FCM token management
- **Notifications**: Get, mark read, clear
- **Admin**: Dashboard APIs, user management, analytics

## Testing Push Notifications

1. Register a device with a valid FCM token
2. Create a subscription or delivery
3. Check mobile device for push notification
4. Check email inbox for email notification (if email configured)

## Common Issues

1. **401 Unauthorized**: Make sure `access_token` is set and valid
2. **403 Forbidden**: Check user role (admin endpoints require admin role)
3. **404 Not Found**: Verify `base_url` is correct
4. **500 Server Error**: Check server logs and environment variables

