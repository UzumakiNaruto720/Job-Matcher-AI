const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  profile: {
    skills: [String],
    experience: {
      years: Number,
      level: {
        type: String,
        enum: ['entry', 'mid', 'senior', 'lead', 'executive']
      }
    },
    education: {
      degree: String,
      field: String
    },
    resumeUrl: String,
    resumeText: String,
    linkedInUrl: String,
    portfolioUrl: String,
    location: {
      city: String,
      state: String,
      country: String,
      remote: Boolean
    }
  },
  preferences: {
    jobTitles: [String],
    industries: [String],
    companies: [String],
    salaryMin: Number,
    salaryMax: Number,
    jobTypes: [{
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship']
    }],
    workMode: [{
      type: String,
      enum: ['remote', 'hybrid', 'onsite']
    }],
    excludeKeywords: [String],
    notificationEnabled: {
      type: Boolean,
      default: true
    },
    autoApply: {
      type: Boolean,
      default: false
    }
  },
  applications: [{
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['applied', 'viewed', 'interviewing', 'offered', 'rejected', 'withdrawn'],
      default: 'applied'
    },
    coverLetter: String,
    notes: String
  }],
  savedJobs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  }],
  notificationPreferences: {
    email: {
      type: Boolean,
      default: true
    },
    newMatches: {
      type: Boolean,
      default: true
    },
    applicationUpdates: {
      type: Boolean,
      default: true
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: Date
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile (without sensitive data)
userSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    email: this.email,
    firstName: this.firstName,
    lastName: this.lastName,
    profile: this.profile,
    preferences: this.preferences,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);