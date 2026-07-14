import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { btnPrimary, formGroup, formInput, formLabel, spinner } from '../../utils/classes';

const authContainer = 'flex min-h-[calc(100vh-140px)] items-center justify-center p-8';
const authCard =
  'w-full max-w-[420px] animate-slide-up rounded-3xl bg-white p-12 shadow-custom-xl max-[480px]:p-8';
const authHeader = 'mb-8 text-center';
const authHeaderTitle = 'mb-2 text-[1.8rem] font-bold text-gray-900 max-[480px]:text-2xl';
const authHeaderSub = 'text-[0.95rem] text-gray-500';
const authBtn = 'mt-2 w-full px-3 py-3 text-base';
const authError =
  'my-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[0.9rem] text-red-500';
const authLinks =
  'mt-6 flex items-center justify-center gap-3 text-[0.9rem]';
const authLink = 'font-medium text-primary no-underline transition-colors duration-300 hover:text-secondary';
const passwordHint = 'mt-1 block text-[0.8rem] text-gray-500';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const { register, error } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'password' || name === 'confirmPassword') {
      setPasswordError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    const { confirmPassword, ...registerData } = formData;
    const result = await register(registerData);
    setLoading(false);
    
    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className={authContainer}>
      <div className={authCard}>
        <div className={authHeader}>
          <h2 className={authHeaderTitle}>Create Account 🎨</h2>
          <p className={authHeaderSub}>Start collecting design feedback today</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={formGroup}>
            <label className={formLabel}>Full Name</label>
            <input
              type="text"
              name="name"
              className={formInput}
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              disabled={loading}
            />
          </div>
          
          <div className={formGroup}>
            <label className={formLabel}>Email Address</label>
            <input
              type="email"
              name="email"
              className={formInput}
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              disabled={loading}
            />
          </div>
          
          <div className={formGroup}>
            <label className={formLabel}>Password</label>
            <input
              type="password"
              name="password"
              className={formInput}
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Create a password"
              disabled={loading}
            />
            <small className={passwordHint}>
              Must be at least 6 characters with uppercase, lowercase, and number
            </small>
          </div>
          
          <div className={formGroup}>
            <label className={formLabel}>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className={formInput}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Confirm your password"
              disabled={loading}
            />
          </div>
          
          {passwordError && <div className={authError}>{passwordError}</div>}
          {error && <div className={authError}>{error}</div>}
          
          <button 
            type="submit" 
            className={`${btnPrimary} ${authBtn}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className={spinner}></span>
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
        
        <div className={authLinks}>
          <span>Already have an account?</span>
          <Link to="/login" className={authLink}>Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
