/**
 * Script to create a delivery boy user
 * Usage: node scripts/createDeliveryBoy.js <phoneNumber> <name> [vehicleNumber] [licenseNumber]
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

const createDeliveryBoy = async () => {
  try {
    await connectDB();

    const phoneNumber = process.argv[2];
    const name = process.argv[3];
    const vehicleNumber = process.argv[4];
    const licenseNumber = process.argv[5];

    if (!phoneNumber || !name) {
      console.error('Please provide phone number and name');
      console.log('Usage: node scripts/createDeliveryBoy.js <phoneNumber> <name> [vehicleNumber] [licenseNumber]');
      process.exit(1);
    }

    // Check if delivery boy already exists
    const existing = await User.findOne({ phoneNumber, role: 'delivery_boy' });
    if (existing) {
      console.log('Delivery boy already exists with this phone number');
      process.exit(0);
    }

    // Create delivery boy user
    const deliveryBoy = await User.create({
      phoneNumber,
      name,
      role: 'delivery_boy',
      vehicleNumber,
      licenseNumber,
      isActive: true,
    });

    console.log('Delivery boy created successfully!');
    console.log('Phone Number:', deliveryBoy.phoneNumber);
    console.log('Name:', deliveryBoy.name);
    console.log('Role:', deliveryBoy.role);
    console.log('Vehicle Number:', deliveryBoy.vehicleNumber || 'N/A');
    console.log('License Number:', deliveryBoy.licenseNumber || 'N/A');
    console.log('ID:', deliveryBoy._id);

    process.exit(0);
  } catch (error) {
    console.error('Error creating delivery boy:', error.message);
    process.exit(1);
  }
};

createDeliveryBoy();

