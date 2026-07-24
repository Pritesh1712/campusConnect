/**
 * Seed Script — Creates a default Admin account
 * Run once with: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const ADMIN = {
  name: 'Admin',
  email: 'admin@campus.com',
  password: 'admin123',
  role: 'admin',
  isApproved: true,
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');

    const existing = await User.findOne({ email: ADMIN.email });
    if (existing) {
      console.log(`⚠️  Admin already exists: ${ADMIN.email}`);
      process.exit(0);
    }

    await User.create(ADMIN);
    console.log('🎉 Admin account created!');
    console.log('─────────────────────────────');
    console.log(`  Email   : ${ADMIN.email}`);
    console.log(`  Password: ${ADMIN.password}`);
    console.log('─────────────────────────────');
    console.log('Go to http://localhost:5173/login and sign in.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

seed();
