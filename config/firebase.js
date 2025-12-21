const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
let firebaseInitialized = false;

const initializeFirebase = () => {
  if (firebaseInitialized) {
    return admin;
  }

  try {
    // Check if Firebase credentials are provided
    if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      console.warn('Firebase service account key not found. Push notifications will be disabled.');
      return null;
    }

    // const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    var serviceAccount = require("../milk-delivery-8c829-firebase-adminsdk-fbsvc-9d4e35f116.json");

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    firebaseInitialized = true;
    console.log('Firebase Admin SDK initialized successfully');
    return admin;
  } catch (error) {
    console.error('Error initializing Firebase Admin SDK:', error.message);
    console.warn('Push notifications will be disabled.');
    return null;
  }
};

// Initialize Firebase on module load
const firebaseAdmin = initializeFirebase();

module.exports = firebaseAdmin;

