// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const demoAuth = require('../services/demoAuth');

module.exports = async function (req, res, next) {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.isDemo) {
      // Demo mode - fetch user by ID
      req.isDemo = true;
      req.userId = decoded.userId;
      const user = await demoAuth.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ msg: 'User not found (demo)' });
      }
      req.user = user;
      next();
    } else {
      // MongoDB mode
      if (mongoose.connection.readyState === 1) {
        // DB is connected, fetch user
        const user = await User.findById(decoded.userId);
        if (!user) {
          return res.status(401).json({ msg: 'User not found' });
        }
        req.user = user;
        req.userId = decoded.userId;
        next();
      } else {
        // DB not connected, but token is not demo - invalid
        return res.status(401).json({ msg: 'Database connection lost' });
      }
    }
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid', error: err.message });
  }
};
