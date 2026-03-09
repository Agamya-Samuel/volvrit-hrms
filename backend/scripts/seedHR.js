require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Create HR User
const createHRUser = async () => {
  try {
    await connectDB();

    // Check if HR user already exists
    const existingHR = await User.findOne({ email: 'hr@volvrit.com' });

    if (existingHR) {
      console.log('HR user already exists!');
      console.log('Email: hr@volvrit.com');
      console.log('Role: hr');
      process.exit(0);
    }

    // Default credentials
    const name = 'HR Admin';
    const email = 'hr@volvrit.com';
    const password = 'admin123';

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create HR user
    const hrUser = await User.create({
      name,
      email,
      passwordHash,
      role: 'hr',
      department: 'Human Resources',
      isActive: true
    });

    console.log('HR User created successfully!');
    console.log('='.repeat(40));
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Role: hr`);
    console.log('='.repeat(40));
    console.log('\nIMPORTANT: Change the password after first login!\n');

    process.exit(0);

  } catch (error) {
    console.error('Error creating HR user:', error.message);
    process.exit(1);
  }
};

createHRUser();
