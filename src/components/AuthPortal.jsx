import React, { useState } from 'react';
import { api } from '../api';
import './AuthPortal.css';

export default function AuthPortal({ onLogin }) {
  const [isLogin, setIsLogin] = useState(false); // default to register first as requested
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!isLogin && !name) {
      setError('Please provide your name.');
      return;
    }

    if (!isLogin && !agreeTerms) {
      setError('You must agree to the Terms of Service & Privacy Policy.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Password validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        // Login flow via API
        const user = await api.login(email, password);
        setSuccess('Authentication successful! Unlocking store...');
        setTimeout(() => {
          onLogin(user);
        }, 1000);
      } else {
        // Register flow via API
        const newUser = await api.register(name, email, password);
        setSuccess('Account created successfully! Loading storefront...');
        setTimeout(() => {
          onLogin(newUser);
        }, 1000);
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Background ambient glowing circles */}
      <div className="glow-circle glow-1"></div>
      <div className="glow-circle glow-2"></div>

      <div className="auth-card glassmorphism">
        <div className="auth-header">
          <div className="logo-box">
            <span className="material-icons logo-icon">shopping_bag</span>
            <span className="logo-text">SWIFT SHOPPY</span>
          </div>
          <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="auth-subtitle">
            {isLogin 
              ? 'Sign in to access your curated premium cart' 
              : 'Register to unlock the Swift Shoppy digital gallery'}
          </p>
        </div>

        {error && (
          <div className="auth-alert error-alert">
            <span className="material-icons alert-icon">error_outline</span>
            <span className="alert-text">{error}</span>
          </div>
        )}

        {success && (
          <div className="auth-alert success-alert">
            <span className="material-icons alert-icon">check_circle_outline</span>
            <span className="alert-text">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <div className="input-with-icon">
                <span className="material-icons input-icon">person</span>
                <input 
                  type="text" 
                  id="reg-name" 
                  placeholder="Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email Address</label>
            <div className="input-with-icon">
              <span className="material-icons input-icon">mail</span>
              <input 
                type="email" 
                id="auth-email" 
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <div className="input-with-icon">
              <span className="material-icons input-icon">lock</span>
              <input 
                type="password" 
                id="auth-password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          {!isLogin && (
            <div className="terms-checkbox">
              <input 
                type="checkbox" 
                id="terms" 
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <label htmlFor="terms">
                I agree to the <span className="highlight">Terms of Service</span> and <span className="highlight">Privacy Policy</span>
              </label>
            </div>
          )}

          <button type="submit" className="btn-primary auth-submit-btn" disabled={loading}>
            {loading ? 'Connecting to Server...' : (isLogin ? 'Sign In Securely' : 'Complete Registration')}
          </button>
        </form>

        <div className="auth-footer">
          <span>
            {isLogin ? "Don't have an account?" : "Already registered?"}{' '}
            <button 
              type="button" 
              className="toggle-mode-btn"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccess('');
              }}
            >
              {isLogin ? 'Register Portal' : 'Login Portal'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
