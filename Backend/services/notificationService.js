const nodemailer = require('nodemailer');
const User = require('../models/User');
const Job = require('../models/Job');

class NotificationService {
  constructor() {
    this.transporter = null;
    this.setupTransporter();
  }

  setupTransporter() {
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER) {
      console.log('Email not configured - notifications will be logged only');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendEmail(to, subject, html) {
    if (!this.transporter) {
      console.log(`[EMAIL NOTIFICATION] To: ${to}, Subject: ${subject}`);
      return { success: false, message: 'Email not configured' };
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"Job Matcher" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html
      });

      console.log('Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email error:', error);
      return { success: false, error: error.message };
    }
  }

  async notifyNewMatches(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationPreferences.email || !user.notificationPreferences.newMatches) {
        return;
      }

      // Find unnotified matches
      const jobs = await Job.find({
        'matches.userId': userId,
        'matches.notified': false,
        'matches.category': { $in: ['excellent', 'good'] }
      }).limit(10);

      if (jobs.length === 0) {
        return;
      }

      // Build email HTML
      const matchList = jobs.map(job => {
        const userMatch = job.matches.find(m => m.userId.toString() === userId.toString());
        return `
          <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h3 style="margin: 0 0 10px 0; color: #2563eb;">
              ${job.title}
            </h3>
            <p style="margin: 5px 0; color: #666;">
              <strong>${job.company.name}</strong> • ${job.location.city || 'Remote'}
            </p>
            <p style="margin: 5px 0;">
              <span style="background: ${userMatch.category === 'excellent' ? '#10b981' : '#3b82f6'}; 
                          color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px;">
                ${userMatch.score}% Match - ${userMatch.category.toUpperCase()}
              </span>
            </p>
            <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">
              ${userMatch.reasons.slice(0, 2).join(' • ')}
            </p>
            <a href="${process.env.FRONTEND_URL}/jobs/${job._id}" 
               style="display: inline-block; margin-top: 10px; padding: 8px 16px; 
                      background: #2563eb; color: white; text-decoration: none; 
                      border-radius: 6px; font-size: 14px;">
              View Job
            </a>
          </div>
        `;
      }).join('');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                     line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">🎯 New Job Matches!</h1>
            <p style="color: #666; margin: 10px 0;">
              We found ${jobs.length} great job${jobs.length > 1 ? 's' : ''} that match your profile
            </p>
          </div>
          
          ${matchList}
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; 
                      text-align: center; color: #666; font-size: 12px;">
            <p>
              You're receiving this because you enabled job match notifications.
              <a href="${process.env.FRONTEND_URL}/settings" style="color: #2563eb;">
                Manage preferences
              </a>
            </p>
          </div>
        </body>
        </html>
      `;

      await this.sendEmail(
        user.email,
        `${jobs.length} New Job Match${jobs.length > 1 ? 'es' : ''} Found!`,
        html
      );

      // Mark as notified
      for (const job of jobs) {
        const match = job.matches.find(m => m.userId.toString() === userId.toString());
        if (match) {
          match.notified = true;
          await job.save();
        }
      }

      console.log(`Sent notification to ${user.email} for ${jobs.length} matches`);
    } catch (error) {
      console.error('Notification error:', error);
    }
  }

  async notifyAllUsers() {
    try {
      const users = await User.find({
        'notificationPreferences.email': true,
        'notificationPreferences.newMatches': true
      });

      console.log(`Notifying ${users.length} users of new matches...`);

      for (const user of users) {
        await this.notifyNewMatches(user._id);
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      console.log('Notification cycle complete');
    } catch (error) {
      console.error('Error notifying users:', error);
    }
  }

  async sendWelcomeEmail(user) {
    const html = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                   line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0;">Welcome to Job Matcher! 🚀</h1>
        </div>
        
        <p>Hi ${user.firstName},</p>
        
        <p>Thanks for joining Job Matcher! We're excited to help you find your dream job.</p>
        
        <h2 style="color: #2563eb;">Get Started:</h2>
        <ol>
          <li><strong>Complete your profile</strong> - Add your skills and experience</li>
          <li><strong>Set your preferences</strong> - Tell us what you're looking for</li>
          <li><strong>Upload your resume</strong> - Get better AI-powered matches</li>
          <li><strong>Start exploring</strong> - Browse matched jobs instantly</li>
        </ol>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL}/profile" 
             style="display: inline-block; padding: 12px 24px; background: #2563eb; 
                    color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Complete Your Profile
          </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          Need help? Just reply to this email and we'll be happy to assist you.
        </p>
      </body>
      </html>
    `;

    return await this.sendEmail(user.email, 'Welcome to Job Matcher!', html);
  }
}

module.exports = new NotificationService();