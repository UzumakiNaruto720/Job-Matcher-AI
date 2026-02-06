import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let newErrors = {};

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the errors below');
      return;
    }

    setIsLoading(true);

    const { confirmPassword, ...userData } = formData;
    const result = await register(userData);

    if (result.success) {
      toast.success('Account created successfully! 🎉');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Registration failed');
    }

    setIsLoading(false);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: 0.05 * i, duration: 0.3 }
    })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-blue-600 to-purple-700 flex items-center justify-center px-4 py-8 overflow-hidden">
      {/* Animated background circles */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-lg w-full relative z-10"
      >
        <div className="glass-card rounded-2xl p-8 shadow-2xl backdrop-blur-xl border border-white/20">
          {/* Header */}
          <motion.div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-block"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg hover:shadow-xl transition-shadow">
                <span className="text-4xl">🚀</span>
              </div>
            </motion.div>
            <motion.h2 
              custom={0}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="text-4xl font-bold gradient-text mb-2"
            >
              Get Started
            </motion.h2>
            <motion.p 
              custom={1}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="text-gray-600 text-lg"
            >
              Create your account in seconds
            </motion.p>
          </motion.div>

          {/* Form */}
          <motion.form 
            onSubmit={handleSubmit} 
            className="space-y-4"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div
                custom={2}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <label htmlFor="firstName" className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <span className="text-lg mr-2">👤</span> First Name
                </label>
                <motion.div
                  animate={{
                    boxShadow: focusedField === 'firstName' 
                      ? '0 0 20px rgba(59, 130, 246, 0.4)'
                      : '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                  className="relative"
                >
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('firstName')}
                    onBlur={() => setFocusedField(null)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white/90 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-200"
                    placeholder="John"
                  />
                </motion.div>
              </motion.div>

              <motion.div
                custom={3}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <label htmlFor="lastName" className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <span className="text-lg mr-2">👤</span> Last Name
                </label>
                <motion.div
                  animate={{
                    boxShadow: focusedField === 'lastName' 
                      ? '0 0 20px rgba(59, 130, 246, 0.4)'
                      : '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                  className="relative"
                >
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('lastName')}
                    onBlur={() => setFocusedField(null)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white/90 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-200"
                    placeholder="Doe"
                  />
                </motion.div>
              </motion.div>
            </div>

            {/* Email Field */}
            <motion.div
              custom={4}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
                <span className="text-lg mr-2">✉️</span> Email Address
              </label>
              <motion.div
                animate={{
                  boxShadow: focusedField === 'email' 
                    ? '0 0 20px rgba(59, 130, 246, 0.4)'
                    : '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
                className="relative"
              >
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white/90 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-200"
                  placeholder="you@example.com"
                />
              </motion.div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              custom={5}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <label htmlFor="password" className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
                <span className="text-lg mr-2">🔒</span> Password
              </label>
              <motion.div
                animate={{
                  boxShadow: focusedField === 'password' 
                    ? '0 0 20px rgba(59, 130, 246, 0.4)'
                    : '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
                className="relative"
              >
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  required
                  minLength="6"
                  className={`w-full px-4 py-3 border-2 rounded-xl bg-white/90 focus:bg-white focus:outline-none transition-all duration-200 ${
                    errors.password ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                  }`}
                  placeholder="••••••••"
                />
              </motion.div>
              {errors.password && (
                <motion.p 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-500 text-sm mt-2 flex items-center"
                >
                  <span className="mr-1">⚠️</span> {errors.password}
                </motion.p>
              )}
            </motion.div>

            {/* Confirm Password Field */}
            <motion.div
              custom={6}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
                <span className="text-lg mr-2">✓</span> Confirm Password
              </label>
              <motion.div
                animate={{
                  boxShadow: focusedField === 'confirmPassword' 
                    ? '0 0 20px rgba(59, 130, 246, 0.4)'
                    : '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
                className="relative"
              >
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  required
                  className={`w-full px-4 py-3 border-2 rounded-xl bg-white/90 focus:bg-white focus:outline-none transition-all duration-200 ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                  }`}
                  placeholder="••••••••"
                />
              </motion.div>
              {errors.confirmPassword && (
                <motion.p 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-500 text-sm mt-2 flex items-center"
                >
                  <span className="mr-1">⚠️</span> {errors.confirmPassword}
                </motion.p>
              )}
            </motion.div>

            {/* Submit Button */}
            <motion.div
              custom={7}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary py-3 mt-6 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    Create Account <span className="ml-2">→</span>
                  </span>
                )}
              </motion.button>
            </motion.div>
          </motion.form>

          {/* Divider */}
          <motion.div 
            custom={8}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="mt-8"
          >
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gradient-to-b from-white to-gray-50 text-gray-600">or</span>
              </div>
            </div>

            <p className="text-center mt-6">
              <span className="text-gray-700">Already have an account? </span>
              <Link 
                to="/login" 
                className="font-bold text-blue-600 hover:text-blue-700 inline-flex items-center group transition-all"
              >
                Sign in
                <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.p 
          custom={9}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="text-center mt-8 text-white/80 text-sm font-light"
        >
          ✨ Join thousands of job seekers finding their perfect match
        </motion.p>
      </motion.div>
    </div>
  );
};

export default Register;