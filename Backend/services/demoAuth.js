/**
 * Demo/Test Authentication
 * Used when MongoDB is unavailable for development/testing
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// In-memory user store for demo mode
const demoUsers = new Map(); // Maps email -> user
const demoUsersById = new Map(); // Maps userId -> user

// Initialize with a test user
const testUserPassword = bcrypt.hashSync('Test@123456', 10);
const testUser = {
  _id: 'demo-user-1',
  email: 'test@example.com',
  password: testUserPassword,
  firstName: 'Test',
  lastName: 'User',
  profile: {
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
    experience: { years: 3, level: 'mid' },
    education: { degree: 'BS Computer Science', field: 'Technology' },
    location: { city: 'San Francisco', state: 'CA', country: 'USA', remote: true }
  },
  preferences: {
    jobTitles: ['Full Stack Developer', 'Frontend Developer'],
    industries: ['Technology', 'SaaS'],
    salaryMin: 80000,
    salaryMax: 150000,
    jobTypes: ['full-time'],
    workMode: ['remote', 'hybrid'],
    notificationEnabled: true
  },
  applications: [],
  savedJobs: [],
  createdAt: new Date(),
  lastLogin: null,
  
  // Methods
  comparePassword: function(candidatePassword) {
    return bcrypt.compareSync(candidatePassword, this.password);
  },
  toPublicJSON: function() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
};

demoUsers.set('test@example.com', testUser);
demoUsersById.set('demo-user-1', testUser);

module.exports = {
  // Register a user in demo mode
  register: async (userData) => {
    const { email, password, firstName, lastName } = userData;
    
    if (demoUsers.has(email)) {
      throw new Error('User already exists with this email');
    }
    
    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = `demo-user-${Date.now()}`;
    const user = {
      _id: userId,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      profile: {},
      preferences: { notificationEnabled: true },
      applications: [],
      savedJobs: [],
      createdAt: new Date(),
      lastLogin: null,
      comparePassword: function(candidatePassword) {
        return bcrypt.compareSync(candidatePassword, this.password);
      },
      toPublicJSON: function() {
        const { password, ...userWithoutPassword } = this;
        return userWithoutPassword;
      }
    };
    
    demoUsers.set(email, user);
    demoUsersById.set(userId, user);
    return user;
  },

  // Find user by email in demo mode
  findByEmail: async (email) => {
    return demoUsers.get(email) || null;
  },

  // Find user by ID in demo mode
  findById: async (userId) => {
    return demoUsersById.get(userId) || null;
  },

  // Update user in demo mode
  updateUser: async (email, updates) => {
    const user = demoUsers.get(email);
    if (!user) throw new Error('User not found');
    
    Object.assign(user, updates);
    demoUsers.set(email, user);
    demoUsersById.set(user._id, user);
    return user;
  },

  // Get all demo users
  getAllUsers: () => {
    return Array.from(demoUsers.values());
  }
};
