require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const fs = require('fs');

// Import routes
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');

// Import services
const schedulerService = require('./services/schedulerService');
const matchingService = require('./services/matchingService');
const notificationService = require('./services/notificationService');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatcher')
.then(() => {
  console.log('✅ Connected to MongoDB');
  // Start scheduled tasks
  if (process.env.NODE_ENV !== 'test') {
    schedulerService.startAll();
  }
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  // Do not exit the process; allow the server to run in degraded mode.
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Resume upload and parsing
const auth = require('./middleware/auth');
app.post('/api/upload-resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    let resumeText = '';

    // Parse PDF
    if (req.file.mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(dataBuffer);
      resumeText = pdfData.text;
    } 
    // Parse text file
    else if (req.file.mimetype === 'text/plain') {
      resumeText = fs.readFileSync(req.file.path, 'utf8');
    }
    else {
      return res.status(400).json({ error: 'Unsupported file type. Please upload PDF or TXT' });
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    // Parse resume with AI
    const parsed = await matchingService.parseResume(resumeText);

    // Update user profile
    req.user.profile.resumeText = resumeText;
    req.user.profile.skills = parsed.skills || req.user.profile.skills;
    req.user.profile.experience = parsed.experience || req.user.profile.experience;
    req.user.profile.education = parsed.education || req.user.profile.education;

    await req.user.save();

    res.json({
      message: 'Resume uploaded and parsed successfully',
      parsed,
      profile: req.user.profile
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: 'Error processing resume' });
  }
});

// Trigger immediate job scraping (admin/testing)
app.post('/api/admin/scrape-now', async (req, res) => {
  try {
    // In production, add admin authentication
    const jobs = await schedulerService.runScrapingNow();
    res.json({ 
      message: 'Job scraping completed', 
      jobsScraped: jobs.length 
    });
  } catch (error) {
    console.error('Manual scrape error:', error);
    res.status(500).json({ error: 'Error scraping jobs' });
  }
});

// Generate cover letter
app.post('/api/jobs/:id/generate-cover-letter', auth, async (req, res) => {
  try {
    const Job = require('./models/Job');
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const coverLetter = await matchingService.generateCoverLetter(job, {
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      ...req.user.profile
    });

    res.json({ coverLetter });
  } catch (error) {
    console.error('Cover letter generation error:', error);
    res.status(500).json({ error: 'Error generating cover letter' });
  }
});

// Get statistics
app.get('/api/stats', auth, async (req, res) => {
  try {
    const Job = require('./models/Job');
    
    const totalJobs = await Job.countDocuments({ isActive: true });
    const matchedJobs = await Job.countDocuments({ 
      isActive: true,
      'matches.userId': req.userId 
    });
    const applications = req.user.applications.length;
    const savedJobs = req.user.savedJobs.length;

    res.json({
      totalJobs,
      matchedJobs,
      applications,
      savedJobs
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Error fetching statistics' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  console.log(`
╔════════════════════════════════════════╗
║   🚀 Job Matcher API Server Running   ║
║                                        ║
║   Port: ${PORT}                         ║
║   Environment: ${process.env.NODE_ENV || 'development'}              ║
║   MongoDB: ${mongoStatus}                   ║
║                                        ║
║   API Endpoints:                       ║
║   • POST /api/auth/register            ║
║   • POST /api/auth/login               ║
║   • GET  /api/jobs/matches             ║
║   • POST /api/upload-resume            ║
║                                        ║
╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⏹️  Shutting down gracefully...');
  schedulerService.stopAll();
  await mongoose.connection.close();
  process.exit(0);
});

module.exports = app;