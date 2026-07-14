import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { btnPrimary, formGroup, formInput, formLabel, spinner } from '../../utils/classes';

// 1. Refined the container and card for a sleeker, "precision tool" look
const authContainer = 'flex min-h-[calc(100vh-140px)] items-center justify-center p-8 bg-gray-50'; // Added a subtle background color if not already handled globally
const authCard =
  'w-full max-w-[420px] animate-slide-up rounded-xl border border-gray-100 bg-white p-10 shadow-lg max-[480px]:p-8';

// 2. Updated typography for a more professional tone
const authHeader = 'mb-8 text-center';
const authHeaderTitle = 'mb-2 text-2xl font-semibold tracking-tight text-gray-900';
const authHeaderSub = 'text-sm text-gray-500';

const authBtn = 'mt-4 w-full px-4 py-2.5 text-sm font-medium transition-colors'; 
const authError =
  'my-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600';
const authSuccess =
  'my-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-emerald-600';

const authLinks =
  'mt-6 flex items-center justify-center gap-3 text-sm';
const authLink = 'font-medium text-gray-600 no-underline transition-colors duration-200 hover:text-gray-900';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login({ email, password });
    setLoading(false);
    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className={authContainer}>
      <div className={authCard}>
        <div className={authHeader}>
          {/* Removed the emoji, changed casing for a mature look */}
          <h2 className={authHeaderTitle}>Welcome back</h2>
          <p className={authHeaderSub}>Sign in to your workspace</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={formGroup}>
            <label className={formLabel}>Email</label>
            <input
              type="email"
              className={formInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@company.com"
              disabled={loading}
            />
          </div>
          
          <div className={formGroup}>
            <label className={formLabel}>Password</label>
            <input
              type="password"
              className={formInput}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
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
              <span className="flex items-center justify-center gap-2">
                <span className={spinner}></span>
                Signing in...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
        
        <div className={authLinks}>
          <Link to="/forgot-password" className={authLink}>Forgot password?</Link>
          <span className="text-gray-300">•</span>
          <Link to="/register" className={authLink}>Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;