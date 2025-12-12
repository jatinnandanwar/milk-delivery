# Environment Variables Setup Guide

This guide will help you set up all environment variables needed for the Milk Delivery API.

## Quick Start

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` file with your actual values

3. Never commit `.env` to git (it's already in .gitignore)

---

## Detailed Configuration

### 1. Server Configuration

```env
PORT=5000                    # Port number for the server
NODE_ENV=development         # Environment: development, production, staging
```

**Example:**
```env
PORT=5000
NODE_ENV=development
```

---

### 2. MongoDB Configuration

#### Option A: Local MongoDB

```env
MONGODB_URI=mongodb://localhost:27017/milk-delivery
```

#### Option B: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get connection string

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/milk-delivery?retryWrites=true&w=majority
```

**Example:**
```env
MONGODB_URI=mongodb://localhost:27017/milk-delivery
```

---

### 3. JWT Configuration

Generate strong random secrets for production:

```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

```env
JWT_SECRET=your-secret-key-min-32-characters-long
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-characters-long
JWT_EXPIRE=7d              # Access token expiry
JWT_REFRESH_EXPIRE=30d      # Refresh token expiry
```

**Example:**
```env
JWT_SECRET=my-super-secret-jwt-key-for-development-only-12345678901234567890
JWT_REFRESH_SECRET=my-super-secret-refresh-key-for-development-only-12345678901234567890
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d
```

---

### 4. Cloudinary Configuration

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Go to Dashboard
3. Copy your credentials

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

**Example:**
```env
CLOUDINARY_CLOUD_NAME=my-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123456789
```

---

### 5. Twilio Configuration (Optional - for OTP SMS)

**Note:** If not configured, OTP will be logged to console in development mode.

1. Sign up at [Twilio](https://www.twilio.com/)
2. Get Account SID and Auth Token from Dashboard
3. Get a phone number

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

**Example:**
```env
TWILIO_ACCOUNT_SID=ACa1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here_32_chars_long
TWILIO_PHONE_NUMBER=+15551234567
```

**OTP Expiry:**
```env
OTP_EXPIRE_MINUTES=10
```

---

### 6. Firebase Configuration (for Push Notifications)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Go to Project Settings > Service Accounts
4. Click "Generate New Private Key"
5. Download the JSON file
6. Copy the entire JSON content

**Option 1: Paste as string (recommended for small projects)**
```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your-project-id",...}
```

**Option 2: Use file path (for large JSON)**
```env
FIREBASE_SERVICE_ACCOUNT_KEY_PATH=./config/firebase-service-account.json
```

**Example:**
```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"my-milk-delivery-app","private_key_id":"a1b2c3d4e5f6g7h8i9j0","private_key":"-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-abc123@my-milk-delivery-app.iam.gserviceaccount.com","client_id":"123456789012345678901","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-abc123%40my-milk-delivery-app.iam.gserviceaccount.com"}
```

---

### 7. Email Configuration (SMTP)

#### Gmail Setup

1. Enable 2-Factor Authentication on your Google account
2. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Generate an app password
4. Use the app password (not your regular password)

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
```

#### Outlook Setup

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=YourPassword123
```

#### SendGrid Setup

1. Sign up at [SendGrid](https://sendgrid.com/)
2. Create an API Key
3. Use "apikey" as username and API key as password

```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### Mailgun Setup

```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASS=your-mailgun-password
```

**Example (Gmail):**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=myapp@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
```

---

## Complete Example .env File

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/milk-delivery

# JWT
JWT_SECRET=my-super-secret-jwt-key-for-development-only-12345678901234567890
JWT_REFRESH_SECRET=my-super-secret-refresh-key-for-development-only-12345678901234567890
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Cloudinary
CLOUDINARY_CLOUD_NAME=my-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123456789

# Twilio (Optional)
TWILIO_ACCOUNT_SID=ACa1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+15551234567
OTP_EXPIRE_MINUTES=10

# Firebase
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"my-project",...}

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=myapp@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
```

---

## Testing Your Configuration

After setting up `.env`, test the configuration:

```bash
# Start the server
npm run dev

# Check health endpoint
curl http://localhost:5000/api/health
```

---

## Security Best Practices

1. ✅ Never commit `.env` to version control
2. ✅ Use strong, random secrets for JWT
3. ✅ Use environment-specific values for production
4. ✅ Rotate secrets regularly in production
5. ✅ Use App Passwords for Gmail (not regular passwords)
6. ✅ Restrict MongoDB access by IP in production
7. ✅ Use environment variables in production (not .env file)

---

## Troubleshooting

### MongoDB Connection Error
- Check if MongoDB is running: `mongod --version`
- Verify connection string format
- Check network/firewall settings

### Cloudinary Upload Error
- Verify credentials in Cloudinary dashboard
- Check file size limits
- Verify API key permissions

### Firebase Not Working
- Verify JSON format is correct
- Check if Firebase project is active
- Verify service account has proper permissions

### Email Not Sending
- Verify SMTP credentials
- Check spam folder
- For Gmail: Use App Password, not regular password
- Check SMTP port and security settings

### Twilio OTP Not Working
- Verify account is active
- Check phone number format (+country code)
- Verify account balance
- Check Twilio logs in dashboard

---

## Need Help?

- Check server logs: `npm run dev`
- Verify environment variables are loaded: Check console output
- Test individual services separately
- Check service dashboards for errors

