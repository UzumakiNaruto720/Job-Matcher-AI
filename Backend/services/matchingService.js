const axios = require('axios');

class MatchingService {
  constructor() {
    this.apiKey = process.env.ANTHROPIC_API_KEY;
  }

  // AI-powered resume parsing
  async parseResume(resumeText) {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{
            role: 'user',
            content: `Parse this resume and extract structured information. Return a JSON object with: skills (array), experience (object with years and level), education (object with degree and field), and summary (string).

Resume:
${resumeText}

Return ONLY valid JSON, no markdown or explanation.`
          }]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      const content = response.data.content[0].text;
      // Clean markdown code blocks if present
      const cleanJson = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (error) {
      console.error('Resume parsing error:', error.response?.data || error.message);
      // Fallback to basic parsing
      return this.basicResumeParser(resumeText);
    }
  }

  // Fallback basic parser
  basicResumeParser(resumeText) {
    const text = resumeText.toLowerCase();
    
    // Extract common skills
    const commonSkills = [
      'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'aws',
      'docker', 'kubernetes', 'git', 'agile', 'scrum', 'api', 'rest',
      'typescript', 'angular', 'vue', 'mongodb', 'postgresql', 'machine learning',
      'data analysis', 'project management', 'leadership', 'communication'
    ];
    
    const skills = commonSkills.filter(skill => text.includes(skill));
    
    // Estimate years of experience
    const yearMatches = text.match(/(\d+)\+?\s*years?/gi);
    const years = yearMatches ? Math.max(...yearMatches.map(m => parseInt(m))) : 0;
    
    // Determine level
    let level = 'entry';
    if (years >= 8) level = 'senior';
    else if (years >= 5) level = 'mid';
    else if (text.includes('lead') || text.includes('manager')) level = 'lead';
    else if (text.includes('director') || text.includes('vp')) level = 'executive';
    
    return {
      skills,
      experience: { years, level },
      education: { degree: '', field: '' },
      summary: resumeText.substring(0, 200) + '...'
    };
  }

  // AI-powered job matching
  async matchJobToUser(job, userProfile, userPreferences) {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `Analyze how well this job matches the user's profile. Return a JSON object with: score (0-100), category (excellent/good/potential/poor), and reasons (array of strings).

User Profile:
Skills: ${userProfile.skills?.join(', ') || 'None listed'}
Experience: ${userProfile.experience?.years || 0} years, ${userProfile.experience?.level || 'entry'} level
Location: ${userProfile.location?.city || 'Not specified'}, Remote: ${userProfile.location?.remote || false}

User Preferences:
Job Types: ${userPreferences.jobTypes?.join(', ') || 'Any'}
Work Mode: ${userPreferences.workMode?.join(', ') || 'Any'}
Salary Min: ${userPreferences.salaryMin || 'Not specified'}

Job Details:
Title: ${job.title}
Company: ${job.company.name}
Location: ${job.location.city || 'Remote'}, Remote: ${job.location.remote}
Required Skills: ${job.skills?.join(', ') || 'Not listed'}
Experience Level: ${job.experienceLevel || 'Not specified'}
Job Type: ${job.jobType}
Salary: ${job.salary.min ? `$${job.salary.min}-$${job.salary.max}` : 'Not disclosed'}

Return ONLY valid JSON, no markdown.`
          }]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      const content = response.data.content[0].text;
      const cleanJson = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (error) {
      console.error('AI matching error:', error.response?.data || error.message);
      // Fallback to rule-based matching
      return job.calculateMatch(userProfile, userPreferences);
    }
  }

  // Batch match jobs for a user
  async batchMatchJobs(jobs, userProfile, userPreferences) {
    const matches = [];
    
    for (const job of jobs) {
      try {
        const match = await this.matchJobToUser(job, userProfile, userPreferences);
        matches.push({
          jobId: job._id,
          ...match
        });
      } catch (error) {
        console.error(`Error matching job ${job._id}:`, error.message);
      }
    }
    
    return matches;
  }

  // Generate personalized cover letter
  async generateCoverLetter(job, userProfile) {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          messages: [{
            role: 'user',
            content: `Write a professional cover letter for this job application.

User Background:
Name: ${userProfile.firstName} ${userProfile.lastName}
Skills: ${userProfile.skills?.join(', ') || 'Various technical skills'}
Experience: ${userProfile.experience?.years || 0} years in the field
Summary: ${userProfile.resumeText?.substring(0, 300) || 'Experienced professional'}

Job:
Title: ${job.title}
Company: ${job.company.name}
Description: ${job.description.substring(0, 500)}

Write a compelling but professional 3-paragraph cover letter. Be specific about how the candidate's skills match the role.`
          }]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      return response.data.content[0].text;
    } catch (error) {
      console.error('Cover letter generation error:', error.response?.data || error.message);
      return this.generateBasicCoverLetter(job, userProfile);
    }
  }

  generateBasicCoverLetter(job, userProfile) {
    return `Dear Hiring Manager,

I am writing to express my interest in the ${job.title} position at ${job.company.name}. With ${userProfile.experience?.years || 'several'} years of experience and expertise in ${userProfile.skills?.slice(0, 3).join(', ') || 'relevant technologies'}, I am confident I would be a valuable addition to your team.

My background in ${userProfile.skills?.[0] || 'technology'} has prepared me well for the challenges described in your job posting. I am particularly excited about the opportunity to contribute to ${job.company.name}'s mission and work on innovative projects.

I would welcome the opportunity to discuss how my skills and experience align with your needs. Thank you for your consideration.

Sincerely,
${userProfile.firstName} ${userProfile.lastName}`;
  }
}

module.exports = new MatchingService();