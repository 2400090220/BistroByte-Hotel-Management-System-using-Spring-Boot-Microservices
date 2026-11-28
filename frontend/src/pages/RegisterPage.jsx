import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  UtensilsCrossed,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Flame,
  CheckCircle2
} from 'lucide-react';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const result = await register(name, email, password);
    if (result.success) {
      navigate('/menu', { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-split-wrapper">
      {/* Left Column: Visual Panel */}
      <div className="auth-visual-panel">
        <div className="visual-panel-overlay"></div>
        <div className="visual-panel-content">
          <div className="visual-badge">
            <Sparkles size={16} className="text-primary" />
            <span>Join the Table</span>
          </div>

          <h2 className="visual-headline">
            Indulge in Gourmet <br />
            Dining Delivered.
          </h2>

          <p className="visual-subtext">
            Register today to order our chef-crafted Biryanis, artisanal wood-fired pizzas, and gourmet platters with live status tracking.
          </p>

          <div className="features-checklist">
            <div className="feature-check-item">
              <CheckCircle2 size={18} className="text-primary" />
              <span>Real-time kitchen order tracking</span>
            </div>
            <div className="feature-check-item">
              <CheckCircle2 size={18} className="text-primary" />
              <span>Dine-in, Takeaway & Delivery fulfillment</span>
            </div>
            <div className="feature-check-item">
              <CheckCircle2 size={18} className="text-primary" />
              <span>Exclusive chef specials & seasonal dishes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Register Form */}
      <div className="auth-form-panel">
        <div className="auth-card-inner">
          <div className="auth-header">
            <div className="auth-brand-badge">
              <UtensilsCrossed size={26} />
            </div>
            <span className="brand-tag-small">GOURMET MICROSERVICES</span>
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Join BistroByte and start ordering delicious food</p>
          </div>

          {error && (
            <div className="alert-box alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                className="form-input"
                placeholder="John Customer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm-password" className="form-label">
                Confirm Password
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              id="register-submit-btn"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
              {!loading && <ArrowRight size={18} style={{ marginLeft: '6px' }} />}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="link-highlight">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
