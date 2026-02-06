const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');
const demoAuth = require('../services/demoAuth');

const router = express.Router();

// Check if MongoDB is connected
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    // Validate input
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    let user;
    let token;

    if (isMongoConnected()) {
      // Use MongoDB
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists with this email' });
      }

      // Create new user
      user = new User({
        email,
        password,
        firstName,
        lastName
      });

      await user.save();
      token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
    } else {
      // Use demo auth
      try {
        user = await demoAuth.register({ email, password, firstName, lastName });
        token = jwt.sign(
          { userId: user._id, isDemo: true },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );
      } catch (error) {
        return res.status(400).json({ error: error.message });
      }
    }

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: user.toPublicJSON(),
      mode: isMongoConnected() ? 'mongodb' : 'demo'
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    let user;
    let token;

    if (isMongoConnected()) {
      // Use MongoDB
      user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      user.lastLogin = new Date();
      await user.save();

      token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
    } else {
      // Use demo auth
      user = await demoAuth.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials (Demo Mode)' });
      }

      if (!user.comparePassword(password)) {
        return res.status(401).json({ error: 'Invalid credentials (Demo Mode)' });
      }

      user.lastLogin = new Date();
      await demoAuth.updateUser(email, { lastLogin: user.lastLogin });

      token = jwt.sign(
        { userId: user._id, isDemo: true },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
    }

    res.json({
      message: 'Login successful',
      token,
      user: user.toPublicJSON(),
      mode: isMongoConnected() ? 'mongodb' : 'demo'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    // Auth middleware already populates req.user
    if (!req.user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    res.json({ user: req.user.toPublicJSON() });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = ['firstName', 'lastName', 'profile', 'preferences'];
    
    // Filter to only allowed updates
    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    let user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Apply updates
    Object.keys(filteredUpdates).forEach(key => {
      if (key === 'profile' || key === 'preferences') {
        user[key] = { ...user[key], ...filteredUpdates[key] };
      } else {
        user[key] = filteredUpdates[key];
      }
    });

    // Save to appropriate storage
    if (isMongoConnected() && user.save) {
      // MongoDB
      await user.save();
    } else if (req.isDemo) {
      // Demo mode
      await demoAuth.updateUser(user.email, user);
    } else {
      return res.status(500).json({ error: 'Unable to update profile' });
    }
    
    res.json({
      message: 'Profile updated successfully',
      user: user.toPublicJSON()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error updating profile' });
  }
});

module.exports = router;