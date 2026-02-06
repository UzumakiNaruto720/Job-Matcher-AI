const express = require('express');
const Job = require('../models/Job');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { matchJobToUser } = require('../services/matchingService');

const router = express.Router();

// Get matched jobs for current user
router.get('/matches', auth, async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    
    // Find jobs with matches for this user
    const query = {
      isActive: true,
      'matches.userId': req.userId
    };
    
    if (category && category !== 'all') {
      query['matches.category'] = category;
    }
    
    const jobs = await Job.find(query)
      .sort({ 'matches.score': -1, postedDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    // Extract match info for current user
    const jobsWithMatches = jobs.map(job => {
      const userMatch = job.matches.find(m => m.userId.toString() === req.userId.toString());
      return {
        ...job,
        matchScore: userMatch?.score || 0,
        matchCategory: userMatch?.category || 'unknown',
        matchReasons: userMatch?.reasons || []
      };
    });
    
    const total = await Job.countDocuments(query);
    
    res.json({
      jobs: jobsWithMatches,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalJobs: total
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Server error fetching matches' });
  }
});

// Get all jobs (with optional filters)
router.get('/', auth, async (req, res) => {
  try {
    const { 
      search, 
      location, 
      jobType, 
      remote, 
      page = 1, 
      limit = 20,
      sortBy = 'postedDate'
    } = req.query;
    
    const query = { isActive: true };
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }
    
    // Location filter
    if (location) {
      query.$or = [
        { 'location.city': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') }
      ];
    }
    
    // Job type filter
    if (jobType) {
      query.jobType = jobType;
    }
    
    // Remote filter
    if (remote === 'true') {
      query['location.remote'] = true;
    }
    
    const sort = {};
    if (sortBy === 'postedDate') {
      sort.postedDate = -1;
    } else if (sortBy === 'company') {
      sort['company.name'] = 1;
    }
    
    const jobs = await Job.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Job.countDocuments(query);
    
    res.json({
      jobs,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalJobs: total
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Server error fetching jobs' });
  }
});

// Get single job by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Get match info for current user if exists
    const userMatch = job.matches.find(m => m.userId.toString() === req.userId.toString());
    
    res.json({
      ...job.toObject(),
      matchScore: userMatch?.score || 0,
      matchCategory: userMatch?.category || 'unknown',
      matchReasons: userMatch?.reasons || []
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Server error fetching job' });
  }
});

// Save job for later
router.post('/:id/save', auth, async (req, res) => {
  try {
    const jobId = req.params.id;
    
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Add to saved jobs if not already saved
    if (!req.user.savedJobs.includes(jobId)) {
      req.user.savedJobs.push(jobId);
      await req.user.save();
    }
    
    res.json({ message: 'Job saved successfully' });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Server error saving job' });
  }
});

// Unsave job
router.delete('/:id/save', auth, async (req, res) => {
  try {
    const jobId = req.params.id;
    
    req.user.savedJobs = req.user.savedJobs.filter(id => id.toString() !== jobId);
    await req.user.save();
    
    res.json({ message: 'Job removed from saved' });
  } catch (error) {
    console.error('Unsave job error:', error);
    res.status(500).json({ error: 'Server error removing saved job' });
  }
});

// Get saved jobs
router.get('/user/saved', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('savedJobs');
    res.json({ jobs: user.savedJobs });
  } catch (error) {
    console.error('Get saved jobs error:', error);
    res.status(500).json({ error: 'Server error fetching saved jobs' });
  }
});

// Apply to job
router.post('/:id/apply', auth, async (req, res) => {
  try {
    const jobId = req.params.id;
    const { coverLetter, notes } = req.body;
    
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Check if already applied
    const existingApplication = req.user.applications.find(
      app => app.jobId.toString() === jobId
    );
    
    if (existingApplication) {
      return res.status(400).json({ error: 'Already applied to this job' });
    }
    
    // Add application
    req.user.applications.push({
      jobId,
      coverLetter,
      notes,
      status: 'applied'
    });
    
    await req.user.save();
    
    // Increment application count on job
    job.applicationCount += 1;
    await job.save();
    
    res.json({ message: 'Application submitted successfully' });
  } catch (error) {
    console.error('Apply to job error:', error);
    res.status(500).json({ error: 'Server error applying to job' });
  }
});

// Get user applications
router.get('/user/applications', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('applications.jobId');
    res.json({ applications: user.applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Server error fetching applications' });
  }
});

module.exports = router;