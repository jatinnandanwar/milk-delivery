/**
 * Script to create an admin user
 * Usage: node scripts/createAdmin.js <phoneNumber> <name>
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

const createAdmin = async () => {
  try {
    await connectDB();

    const phoneNumber = process.argv[2];
    const name = process.argv[3] || 'Admin User';

    if (!phoneNumber) {
      console.error('Please provide a phone number');
      console.log('Usage: node scripts/createAdmin.js <phoneNumber> <name>');
      process.exit(1);
    }

    // Check if admin already exists
    const existingAdmin = await User.findOne({ phoneNumber, role: 'admin' });
    if (existingAdmin) {
      console.log('Admin user already exists with this phone number');
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      phoneNumber,
      name,
      role: 'admin',
      isActive: true,
    });

    console.log('Admin user created successfully!');
    console.log('Phone Number:', admin.phoneNumber);
    console.log('Name:', admin.name);
    console.log('Role:', admin.role);
    console.log('ID:', admin._id);

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();

