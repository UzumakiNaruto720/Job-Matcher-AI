const axios = require('axios');
const cheerio = require('cheerio');
const Job = require('../models/Job');

class ScraperService {
  constructor() {
    this.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
  }

  // Scrape jobs from a company career page
  async scrapeCompanyWebsite(url, companyName) {
    try {
      const response = await axios.get(url, {
        headers: { 'User-Agent': this.userAgent }
      });
      
      const $ = cheerio.load(response.data);
      const jobs = [];

      // Generic selectors - would need customization per company
      $('.job-listing, .career-item, [data-job]').each((i, elem) => {
        const $elem = $(elem);
        
        const title = $elem.find('h2, h3, .job-title, .title').first().text().trim();
        const location = $elem.find('.location, .job-location').first().text().trim();
        const description = $elem.find('.description, .job-description').first().text().trim();
        const link = $elem.find('a').first().attr('href');
        
        if (title) {
          jobs.push({
            title,
            company: {
              name: companyName,
              website: url
            },
            description: description || 'No description available',
            location: this.parseLocation(location),
            source: {
              platform: 'company-website',
              url: link?.startsWith('http') ? link : `${url}${link}`
            }
          });
        }
      });

      return jobs;
    } catch (error) {
      console.error(`Error scraping ${url}:`, error.message);
      return [];
    }
  }

  // Parse location string into structured data
  parseLocation(locationStr) {
    const location = {
      city: '',
      state: '',
      country: '',
      remote: false,
      hybrid: false
    };

    if (!locationStr) return location;

    const lower = locationStr.toLowerCase();
    
    // Check for remote
    if (lower.includes('remote')) {
      location.remote = true;
    }
    
    if (lower.includes('hybrid')) {
      location.hybrid = true;
    }

    // Parse city, state
    const parts = locationStr.split(',').map(p => p.trim());
    if (parts.length >= 1) location.city = parts[0];
    if (parts.length >= 2) location.state = parts[1];
    if (parts.length >= 3) location.country = parts[2];

    return location;
  }

  // Mock Indeed API scraper (would need actual API key)
  async scrapeIndeed(keywords, location, limit = 20) {
    try {
      // In production, use Indeed API with publisher ID
      // This is a simplified example
      const jobs = [];
      
      const searchUrl = `https://www.indeed.com/jobs?q=${encodeURIComponent(keywords)}&l=${encodeURIComponent(location)}`;
      
      const response = await axios.get(searchUrl, {
        headers: { 'User-Agent': this.userAgent }
      });
      
      const $ = cheerio.load(response.data);
      
      $('.job_seen_beacon, .jobsearch-SerpJobCard').slice(0, limit).each((i, elem) => {
        const $elem = $(elem);
        
        const title = $elem.find('.jobTitle, h2.jobTitle').text().trim();
        const company = $elem.find('.companyName').text().trim();
        const location = $elem.find('.companyLocation').text().trim();
        const description = $elem.find('.job-snippet').text().trim();
        const jobUrl = $elem.find('a.jcs-JobTitle').attr('href');
        
        if (title && company) {
          jobs.push({
            title,
            company: { name: company },
            description: description || 'See full job posting for details',
            location: this.parseLocation(location),
            source: {
              platform: 'indeed',
              url: jobUrl ? `https://www.indeed.com${jobUrl}` : searchUrl,
              externalId: `indeed-${Date.now()}-${i}`
            },
            skills: this.extractSkills(title + ' ' + description),
            jobType: 'full-time',
            isActive: true
          });
        }
      });

      return jobs;
    } catch (error) {
      console.error('Indeed scraping error:', error.message);
      return [];
    }
  }

  // Mock LinkedIn scraper (would need LinkedIn API partnership)
  async scrapeLinkedIn(keywords, location, limit = 20) {
    // LinkedIn requires official API partnership
    // This is a placeholder for the structure
    console.log('LinkedIn scraping requires official API access');
    
    // Return mock data for demo
    return this.getMockJobs('linkedin', limit);
  }

  // Extract common tech skills from text
  extractSkills(text) {
    const skillKeywords = [
      'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'AWS',
      'Docker', 'Kubernetes', 'TypeScript', 'Angular', 'Vue', 'MongoDB',
      'PostgreSQL', 'Git', 'Agile', 'Scrum', 'REST', 'API', 'GraphQL',
      'Machine Learning', 'Data Analysis', 'C++', 'C#', '.NET', 'Ruby',
      'PHP', 'Swift', 'Kotlin', 'Go', 'Rust', 'DevOps', 'CI/CD',
      'TensorFlow', 'PyTorch', 'Spark', 'Hadoop', 'Redis', 'Elasticsearch'
    ];

    const foundSkills = [];
    const lowerText = text.toLowerCase();

    skillKeywords.forEach(skill => {
      if (lowerText.includes(skill.toLowerCase())) {
        foundSkills.push(skill);
      }
    });

    return foundSkills;
  }

  // Generate mock jobs for demo/testing
  getMockJobs(platform, count = 20) {
    const jobs = [];
    const titles = [
      'Senior Software Engineer', 'Full Stack Developer', 'Frontend Engineer',
      'Backend Developer', 'DevOps Engineer', 'Data Scientist',
      'Product Manager', 'UX Designer', 'Machine Learning Engineer',
      'Cloud Architect', 'Security Engineer', 'Mobile Developer'
    ];
    
    const companies = [
      { name: 'TechCorp', industry: 'Technology' },
      { name: 'DataFlow Inc', industry: 'Data Analytics' },
      { name: 'CloudSystems', industry: 'Cloud Services' },
      { name: 'InnovateLabs', industry: 'Software' },
      { name: 'SecureNet', industry: 'Cybersecurity' }
    ];

    const cities = ['San Francisco', 'New York', 'Austin', 'Seattle', 'Remote'];
    const states = ['CA', 'NY', 'TX', 'WA', ''];

    for (let i = 0; i < count; i++) {
      const title = titles[Math.floor(Math.random() * titles.length)];
      const company = companies[Math.floor(Math.random() * companies.length)];
      const cityIndex = Math.floor(Math.random() * cities.length);
      
      jobs.push({
        title,
        company: {
          name: company.name,
          industry: company.industry,
          website: `https://${company.name.toLowerCase().replace(/\s/g, '')}.com`
        },
        description: `We are looking for a talented ${title} to join our growing team. You will work on cutting-edge projects and collaborate with experienced professionals.`,
        requirements: [
          '3+ years of relevant experience',
          'Strong problem-solving skills',
          'Excellent communication abilities'
        ],
        skills: this.extractSkills(title),
        location: {
          city: cities[cityIndex],
          state: cities[cityIndex] === 'Remote' ? '' : states[cityIndex],
          remote: cities[cityIndex] === 'Remote' || Math.random() > 0.6
        },
        salary: {
          min: 80000 + Math.floor(Math.random() * 100000),
          max: 120000 + Math.floor(Math.random() * 150000),
          currency: 'USD',
          period: 'yearly'
        },
        jobType: Math.random() > 0.8 ? 'contract' : 'full-time',
        experienceLevel: ['mid', 'senior', 'lead'][Math.floor(Math.random() * 3)],
        source: {
          platform,
          url: `https://${platform}.com/jobs/example-${i}`,
          externalId: `${platform}-mock-${Date.now()}-${i}`
        },
        postedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        isActive: true
      });
    }

    return jobs;
  }

  // Save scraped jobs to database
  async saveJobs(jobs) {
    const savedJobs = [];
    
    for (const jobData of jobs) {
      try {
        // Check if job already exists (avoid duplicates)
        const existing = await Job.findOne({
          'source.platform': jobData.source.platform,
          'source.externalId': jobData.source.externalId
        });

        if (existing) {
          console.log(`Job already exists: ${jobData.title} at ${jobData.company.name}`);
          continue;
        }

        const job = new Job(jobData);
        await job.save();
        savedJobs.push(job);
        console.log(`Saved: ${job.title} at ${job.company.name}`);
      } catch (error) {
        console.error(`Error saving job ${jobData.title}:`, error.message);
      }
    }

    return savedJobs;
  }

  // Main scraping orchestrator
  async scrapeAll() {
    console.log('Starting job scraping...');
    
    const allJobs = [];
    
    // Scrape from multiple sources
    try {
      // Mock LinkedIn jobs
      const linkedInJobs = await this.scrapeLinkedIn('software engineer', 'United States', 30);
      allJobs.push(...linkedInJobs);
      
      // Mock Indeed jobs
      const indeedJobs = await this.scrapeIndeed('developer', 'San Francisco', 30);
      allJobs.push(...indeedJobs);
      
      // Example company websites
      const companyJobs = await this.scrapeCompanyWebsite(
        'https://careers.example.com',
        'Example Corp'
      );
      allJobs.push(...companyJobs);
      
    } catch (error) {
      console.error('Scraping error:', error);
    }

    // Save all jobs
    const savedJobs = await this.saveJobs(allJobs);
    console.log(`Scraping complete. Saved ${savedJobs.length} new jobs.`);
    
    return savedJobs;
  }
}

module.exports = new ScraperService();