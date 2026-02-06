import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
};

// Job APIs
export const jobAPI = {
  getMatches: (params) => api.get('/jobs/matches', { params }),
  getAllJobs: (params) => api.get('/jobs', { params }),
  getJobById: (id) => api.get(`/jobs/${id}`),
  saveJob: (id) => api.post(`/jobs/${id}/save`),
  unsaveJob: (id) => api.delete(`/jobs/${id}/save`),
  getSavedJobs: () => api.get('/jobs/user/saved'),
  applyToJob: (id, data) => api.post(`/jobs/${id}/apply`, data),
  getApplications: () => api.get('/jobs/user/applications'),
  generateCoverLetter: (id) => api.post(`/jobs/${id}/generate-cover-letter`),
};

// Upload API
export const uploadAPI = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

// Stats API
export const statsAPI = {
  getStats: () => api.get('/stats')
};

// Admin APIs
export const adminAPI = {
  scrapeNow: () => api.post('/admin/scrape-now')
};

export default api;