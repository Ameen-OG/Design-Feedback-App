import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
const authSuccess =
  'my-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-[0.9rem] text-emerald-500';
const authLinks =
  'mt-6 flex items-center justify-center gap-3 text-[0.9rem]';
const authLink = 'font-medium text-primary no-underline transition-colors duration-300 hover:text-secondary';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { forgotPassword, error } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await forgotPassword(email);
    setLoading(false);
    if (result.success) {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className={authContainer}>
        <div className={authCard}>
          <div className={authHeader}>
            <h2 className={authHeaderTitle}>Check Your Email 📧</h2>
            <p className={authHeaderSub}>
              We've sent password reset instructions to <strong>{email}</strong>
            </p>
          </div>
          <div className={authSuccess}>
            <p>Please check your email and follow the link to reset your password.</p>
          </div>
          <div className={authLinks}>
            <Link to="/login" className={authLink}>Back to Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={authContainer}>
      <div className={authCard}>
        <div className={authHeader}>
          <h2 className={authHeaderTitle}>Forgot Password? 🔑</h2>
          <p className={authHeaderSub}>Enter your email and we'll send you a reset link</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={formGroup}>
            <label className={formLabel}>Email Address</label>
            <input
              type="email"
              className={formInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
              disabled={loading}
            />
          </div>
          
          {error && <div className={authError}>{error}</div>}
          
          <button 
            type="submit" 
            className={`${btnPrimary} ${authBtn}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className={spinner}></span>
                Sending...
              </>
            ) : (
              'Send Reset Link'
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

export default ForgotPassword;
