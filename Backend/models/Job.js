const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    name: {
      type: String,
      required: true
    },
    website: String,
    logo: String,
    size: String,
    industry: String
  },
  description: {
    type: String,
    required: true
  },
  requirements: [String],
  responsibilities: [String],
  skills: [String],
  location: {
    city: String,
    state: String,
    country: String,
    remote: Boolean,
    hybrid: Boolean
  },
  salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    period: {
      type: String,
      enum: ['hourly', 'monthly', 'yearly'],
      default: 'yearly'
    }
  },
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship', 'temporary'],
    default: 'full-time'
  },
  experienceLevel: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'lead', 'executive']
  },
  source: {
    platform: {
      type: String,
      enum: ['linkedin', 'indeed', 'company-website', 'glassdoor', 'manual'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    externalId: String
  },
  benefits: [String],
  applicationDeadline: Date,
  postedDate: {
    type: Date,
    default: Date.now
  },
  scrapedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  // For AI matching - embeddings and parsed data
  parsed: {
    keywords: [String],
    requiredSkills: [String],
    preferredSkills: [String],
    yearsExperience: Number,
    educationRequired: String
  },
  // Matching metadata
  matches: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    score: Number,
    matchedAt: {
      type: Date,
      default: Date.now
    },
    category: {
      type: String,
      enum: ['excellent', 'good', 'potential', 'poor']
    },
    reasons: [String],
    notified: {
      type: Boolean,
      default: false
    }
  }]
});

// Indexes for efficient querying
jobSchema.index({ 'company.name': 1 });
jobSchema.index({ title: 'text', description: 'text' });
jobSchema.index({ 'location.city': 1, 'location.remote': 1 });
jobSchema.index({ jobType: 1, experienceLevel: 1 });
jobSchema.index({ postedDate: -1 });
jobSchema.index({ 'source.platform': 1, 'source.externalId': 1 }, { unique: true, sparse: true });

// Method to calculate match score with a user
jobSchema.methods.calculateMatch = function(userProfile, userPreferences) {
  let score = 0;
  const reasons = [];
  
  // Skills matching (40 points)
  if (userProfile.skills && this.skills) {
    const matchedSkills = userProfile.skills.filter(skill => 
      this.skills.some(jobSkill => 
        jobSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(jobSkill.toLowerCase())
      )
    );
    const skillScore = (matchedSkills.length / Math.max(this.skills.length, 1)) * 40;
    score += skillScore;
    if (matchedSkills.length > 0) {
      reasons.push(`Matched ${matchedSkills.length} skills: ${matchedSkills.slice(0, 3).join(', ')}`);
    }
  }
  
  // Experience level matching (20 points)
  if (userProfile.experience && userProfile.experience.level === this.experienceLevel) {
    score += 20;
    reasons.push('Experience level matches');
  } else if (userProfile.experience) {
    const levels = ['entry', 'mid', 'senior', 'lead', 'executive'];
    const userLevel = levels.indexOf(userProfile.experience.level);
    const jobLevel = levels.indexOf(this.experienceLevel);
    if (Math.abs(userLevel - jobLevel) === 1) {
      score += 10;
      reasons.push('Experience level close match');
    }
  }
  
  // Location matching (15 points)
  if (userPreferences.workMode && userPreferences.workMode.includes('remote') && this.location.remote) {
    score += 15;
    reasons.push('Remote work available');
  } else if (userProfile.location && this.location.city === userProfile.location.city) {
    score += 15;
    reasons.push('Location matches');
  } else if (userProfile.location && this.location.state === userProfile.location.state) {
    score += 8;
  }
  
  // Job type matching (10 points)
  if (userPreferences.jobTypes && userPreferences.jobTypes.includes(this.jobType)) {
    score += 10;
    reasons.push('Job type matches preferences');
  }
  
  // Salary matching (15 points)
  if (userPreferences.salaryMin && this.salary.min && this.salary.min >= userPreferences.salaryMin) {
    score += 15;
    reasons.push('Salary meets requirements');
  } else if (userPreferences.salaryMin && this.salary.max && this.salary.max >= userPreferences.salaryMin) {
    score += 8;
  }
  
  // Determine category
  let category;
  if (score >= 75) category = 'excellent';
  else if (score >= 60) category = 'good';
  else if (score >= 40) category = 'potential';
  else category = 'poor';
  
  return { score, category, reasons };
};

module.exports = mongoose.model('Job', jobSchema);