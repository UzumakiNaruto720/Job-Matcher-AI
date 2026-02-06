import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from './AuthContext';
import { jobAPI, statsAPI } from './api';
import { toast } from 'react-toastify';
import JobCard from './JobCard';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [jobsRes, statsRes] = await Promise.all([
        jobAPI.getMatches({ category: filter === 'all' ? undefined : filter }),
        statsAPI.getStats()
      ]);

      setJobs(jobsRes.data.jobs);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Load dashboard error:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filterButtons = [
    { value: 'all', label: 'All Matches', icon: '🎯' },
    { value: 'excellent', label: 'Excellent', icon: '⭐' },
    { value: 'good', label: 'Good', icon: '👍' },
    { value: 'potential', label: 'Potential', icon: '💡' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold mb-2">
              Welcome back, {user?.firstName}! 👋
            </h1>
            <p className="text-blue-100">
              Here are your personalized job matches
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8">
        {/* Stats Cards */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
          >
            <div className="glass-card rounded-xl p-6 text-center">
              <div className="text-3xl mb-2">📊</div>
              <div className="text-2xl font-bold text-gray-800">{stats.totalJobs}</div>
              <div className="text-sm text-gray-600">Total Jobs</div>
            </div>
            <div className="glass-card rounded-xl p-6 text-center">
              <div className="text-3xl mb-2">🎯</div>
              <div className="text-2xl font-bold text-blue-600">{stats.matchedJobs}</div>
              <div className="text-sm text-gray-600">Matched Jobs</div>
            </div>
            <div className="glass-card rounded-xl p-6 text-center">
              <div className="text-3xl mb-2">📝</div>
              <div className="text-2xl font-bold text-green-600">{stats.applications}</div>
              <div className="text-sm text-gray-600">Applications</div>
            </div>
            <div className="glass-card rounded-xl p-6 text-center">
              <div className="text-3xl mb-2">💾</div>
              <div className="text-2xl font-bold text-purple-600">{stats.savedJobs}</div>
              <div className="text-sm text-gray-600">Saved Jobs</div>
            </div>
          </motion.div>
        )}

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-4 mb-8">
          {filterButtons.map((btn) => (
            <motion.button
              key={btn.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(btn.value)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                filter === btn.value
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:shadow-md'
              }`}
            >
              <span className="mr-2">{btn.icon}</span>
              {btn.label}
            </motion.button>
          ))}
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 skeleton h-64" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-xl p-12 text-center"
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No matches yet</h3>
            <p className="text-gray-600 mb-6">
              Complete your profile to get better job matches
            </p>
            <Link to="/profile" className="btn-primary inline-block">
              Complete Profile
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {jobs.map((job, index) => (
              <motion.div
                key={job._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <JobCard job={job} onUpdate={loadDashboard} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;