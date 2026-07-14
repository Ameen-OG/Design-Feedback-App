import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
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

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const { resetPassword, error } = useAuth();
  const navigate = useNavigate();
  const { token } = useParams();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    const result = await resetPassword(token, password);
    setLoading(false);
    
    if (result.success) {
      navigate('/login');
    }
  };

  return (
    <div className={authContainer}>
      <div className={authCard}>
        <div className={authHeader}>
          <h2 className={authHeaderTitle}>Reset Password 🔐</h2>
          <p className={authHeaderSub}>Enter your new password</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={formGroup}>
            <label className={formLabel}>New Password</label>
            <input
              type="password"
              className={formInput}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter new password"
              disabled={loading}
            />
            <small className={passwordHint}>
              Must be at least 6 characters with uppercase, lowercase, and number
            </small>
          </div>
          
          <div className={formGroup}>
            <label className={formLabel}>Confirm New Password</label>
            <input
              type="password"
              className={formInput}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm new password"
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
                Resetting...
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </form>
        
        <div className={authLinks}>
          <Link to="/login" className={authLink}>Back to Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
