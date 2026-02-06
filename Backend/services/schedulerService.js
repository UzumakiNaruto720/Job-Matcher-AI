const cron = require('node-cron');
const scraperService = require('./scraperService');
const matchingService = require('./matchingService');
const notificationService = require('./notificationService');
const User = require('../models/User');
const Job = require('../models/Job');

class SchedulerService {
  constructor() {
    this.jobs = [];
  }

  // Scrape new jobs every 6 hours
  startJobScraping() {
    const task = cron.schedule('0 */6 * * *', async () => {
      console.log('Running scheduled job scraping...');
      try {
        const newJobs = await scraperService.scrapeAll();
        console.log(`Scraped ${newJobs.length} new jobs`);
        
        // Match new jobs to users
        if (newJobs.length > 0) {
          await this.matchNewJobsToUsers(newJobs);
        }
      } catch (error) {
        console.error('Scraping job error:', error);
      }
    });

    this.jobs.push(task);
    console.log('Job scraping scheduled (every 6 hours)');
  }

  // Match new jobs to all active users
  async matchNewJobsToUsers(jobs) {
    try {
      const users = await User.find({ 'preferences.notificationEnabled': true });
      console.log(`Matching ${jobs.length} jobs to ${users.length} users...`);

      for (const user of users) {
        for (const job of jobs) {
          try {
            // Calculate match
            const match = await matchingService.matchJobToUser(
              job,
              user.profile,
              user.preferences
            );

            // Only save good matches
            if (match.score >= 40) {
              job.matches.push({
                userId: user._id,
                score: match.score,
                category: match.category,
                reasons: match.reasons,
                notified: false
              });
            }
          } catch (error) {
            console.error(`Error matching job ${job._id} to user ${user._id}:`, error.message);
          }
        }

        // Save updated jobs
        for (const job of jobs) {
          if (job.matches.length > 0) {
            await job.save();
          }
        }
      }

      console.log('Job matching complete');
    } catch (error) {
      console.error('Match jobs error:', error);
    }
  }

  // Send notifications every hour
  startNotifications() {
    const task = cron.schedule('0 * * * *', async () => {
      console.log('Sending notifications...');
      try {
        await notificationService.notifyAllUsers();
      } catch (error) {
        console.error('Notification job error:', error);
      }
    });

    this.jobs.push(task);
    console.log('Notifications scheduled (every hour)');
  }

  // Clean up old jobs (older than 60 days)
  startJobCleanup() {
    const task = cron.schedule('0 2 * * *', async () => {
      console.log('Cleaning up old jobs...');
      try {
        const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
        const result = await Job.deleteMany({
          postedDate: { $lt: sixtyDaysAgo },
          isActive: false
        });
        console.log(`Deleted ${result.deletedCount} old jobs`);
      } catch (error) {
        console.error('Cleanup job error:', error);
      }
    });

    this.jobs.push(task);
    console.log('Job cleanup scheduled (daily at 2 AM)');
  }

  // Start all scheduled tasks
  startAll() {
    console.log('Starting scheduler service...');
    this.startJobScraping();
    this.startNotifications();
    this.startJobCleanup();
    console.log(`${this.jobs.length} scheduled tasks running`);
  }

  // Stop all scheduled tasks
  stopAll() {
    this.jobs.forEach(job => job.stop());
    this.jobs = [];
    console.log('All scheduled tasks stopped');
  }

  // Run job scraping immediately (for testing)
  async runScrapingNow() {
    console.log('Running immediate job scraping...');
    const newJobs = await scraperService.scrapeAll();
    await this.matchNewJobsToUsers(newJobs);
    return newJobs;
  }
}

module.exports = new SchedulerService();