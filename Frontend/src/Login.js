import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(formData);

    if (result.success) {
      toast.success('Welcome back! 🎉');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Login failed');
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
      transition: { delay: 0.1 * i, duration: 0.4 }
    })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center px-4 overflow-hidden">
      {/* Animated background circles */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-md w-full relative z-10"
      >
        <div className="glass-card rounded-2xl p-8 shadow-2xl backdrop-blur-xl border border-white/20">
          {/* Logo/Header */}
          <motion.div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-block"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg hover:shadow-xl transition-shadow">
                <span className="text-4xl">🎯</span>
              </div>
            </motion.div>
            <motion.h2 
              custom={0}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="text-4xl font-bold gradient-text mb-2"
            >
              Welcome Back
            </motion.h2>
            <motion.p 
              custom={1}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="text-gray-600 text-lg"
            >
              Sign in to find your dream job
            </motion.p>
          </motion.div>

          {/* Form */}
          <motion.form 
            onSubmit={handleSubmit} 
            className="space-y-5"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {/* Email Field */}
            <motion.div
              custom={2}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="relative"
            >
              <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-3 flex items-center">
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
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white/90 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-200 placeholder-gray-400"
                  placeholder="you@example.com"
                />
              </motion.div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              custom={3}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="relative"
            >
              <label htmlFor="password" className="block text-sm font-semibold text-gray-800 mb-3 flex items-center">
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
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white/90 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-200 placeholder-gray-400"
                  placeholder="••••••••"
                />
              </motion.div>
            </motion.div>

            {/* Sign In Button */}
            <motion.div
              custom={4}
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
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    Sign In <span className="ml-2">→</span>
                  </span>
                )}
              </motion.button>
            </motion.div>
          </motion.form>

          {/* Divider */}
          <motion.div 
            custom={5}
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
              <span className="text-gray-700">Don't have an account? </span>
              <Link 
                to="/register" 
                className="font-bold text-blue-600 hover:text-blue-700 inline-flex items-center group transition-all"
              >
                Sign up for free
                <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.p 
          custom={6}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="text-center mt-8 text-white/80 text-sm font-light"
        >
          🚀 Find jobs that match your skills and preferences
        </motion.p>
      </motion.div>
    </div>
  );
};

export default Login;