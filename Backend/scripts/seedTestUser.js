#!/usr/bin/env node

/**
 * Seed test user for development and testing
 * Run with: node scripts/seedTestUser.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const testUser = {
  email: 'test@example.com',
  password: 'Test@123456',
  firstName: 'Test',
  lastName: 'User',
  profile: {
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'REST APIs'],
    experience: {
      years: 3,
      level: 'mid'
    },
    education: {
      degree: 'Bachelor of Science',
      field: 'Computer Science'
    },
    location: {
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      remote: true
    }
  },
  preferences: {
    jobTitles: ['Full Stack Developer', 'Frontend Developer', 'Backend Developer'],
    industries: ['Technology', 'Fintech', 'SaaS'],
    salaryMin: 80000,
    salaryMax: 150000,
    jobTypes: ['full-time'],
    workMode: ['remote', 'hybrid'],
    notificationEnabled: true,
    autoApply: false
  }
};

async function seedDatabase() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatcher';
    console.log('Connecting to MongoDB:', mongoUri.replace(/:[^:]*@/, ':***@'));

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✅ Connected to MongoDB');

    // Check if test user already exists
    const existingUser = await User.findOne({ email: testUser.email });
    if (existingUser) {
      console.log('⚠️  Test user already exists. Skipping creation.');
      console.log('Test user credentials:');
      console.log(`  Email: ${testUser.email}`);
      console.log(`  Password: ${testUser.password}`);
      await mongoose.connection.close();
      return;
    }

    // Create new test user
    const user = new User(testUser);
    await user.save();

    console.log('✅ Test user created successfully!');
    console.log('\nTest user credentials:');
    console.log(`  Email: ${testUser.email}`);
    console.log(`  Password: ${testUser.password}`);
    console.log('\nYou can now login to the app with these credentials.');

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
      console.error('\n⚠️  Cannot connect to MongoDB. Make sure:');
      console.error('  1. You have a MongoDB instance running locally, or');
      console.error('  2. Your MONGODB_URI in Backend/.env is correct');
      console.error('\nTo use MongoDB Atlas (Cloud), update your .env file:');
      console.error('  MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/jobmatcher');
    }
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
