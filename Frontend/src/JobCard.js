import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { jobAPI } from './api';
import { toast } from 'react-toastify';
import { formatDistance } from 'date-fns';

const JobCard = ({ job, onUpdate }) => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const getMatchBadgeClass = (category) => {
    const classes = {
      excellent: 'match-badge-excellent',
      good: 'match-badge-good',
      potential: 'match-badge-potential'
    };
    return classes[category] || 'bg-gray-500';
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    setSaving(true);
    try {
      if (saved) {
        await jobAPI.unsaveJob(job._id);
        setSaved(false);
        toast.info('Job removed from saved');
      } else {
        await jobAPI.saveJob(job._id);
        setSaved(true);
        toast.success('Job saved successfully!');
      }
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handleViewJob = () => {
    navigate(`/jobs/${job._id}`);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="job-card p-6 relative overflow-hidden"
      onClick={handleViewJob}
    >
      {/* Match Badge */}
      <div className="absolute top-4 right-4">
        <div className={`${getMatchBadgeClass(job.matchCategory)} text-white px-3 py-1 rounded-full text-xs font-bold`}>
          {job.matchScore}% Match
        </div>
      </div>

      {/* Company Logo/Icon */}
      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-2xl mb-4">
        {job.company.logo ? (
          <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-cover rounded-lg" />
        ) : (
          '🏢'
        )}
      </div>

      {/* Job Title */}
      <h3 className="text-xl font-bold text-gray-800 mb-2 pr-16">
        {job.title}
      </h3>

      {/* Company Name */}
      <p className="text-gray-600 font-medium mb-3">
        {job.company.name}
      </p>

      {/* Location & Type */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          📍 {job.location.remote ? 'Remote' : job.location.city}
        </span>
        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
          💼 {job.jobType}
        </span>
      </div>

      {/* Match Reasons */}
      {job.matchReasons && job.matchReasons.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-gray-700 mb-2 font-medium">Why it's a match:</p>
          <ul className="text-sm text-gray-600 space-y-1">
            {job.matchReasons.slice(0, 2).map((reason, index) => (
              <li key={index} className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {job.skills.slice(0, 3).map((skill, index) => (
              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                {skill}
              </span>
            ))}
            {job.skills.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                +{job.skills.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Salary */}
      {job.salary && job.salary.min && (
        <p className="text-sm font-semibold text-green-600 mb-4">
          💰 ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()} / year
        </p>
      )}

      {/* Posted Date */}
      <p className="text-xs text-gray-500 mb-4">
        Posted {formatDistance(new Date(job.postedDate), new Date(), { addSuffix: true })}
      </p>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/jobs/${job._id}`);
          }}
          className="flex-1 btn-primary py-2 text-sm"
        >
          View Details
        </button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleSave}
          disabled={saving}
          className={`px-4 py-2 rounded-lg border-2 transition-all ${
            saved
              ? 'bg-red-500 border-red-500 text-white'
              : 'bg-white border-gray-300 text-gray-700 hover:border-red-500'
          }`}
        >
          {saved ? '❤️' : '🤍'}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default JobCard;