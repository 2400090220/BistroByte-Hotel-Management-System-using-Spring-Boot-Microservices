import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  UtensilsCrossed,
  AlertCircle,
  ArrowRight,
  UserCheck,
  ShieldCheck,
  ChefHat,
  Sparkles,
  Flame,
  Award
} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/menu';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message);
    }
  };

  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="auth-split-wrapper">
      {/* Left Column: Visual Showcase */}
      <div className="auth-visual-panel">
        <div className="visual-panel-overlay"></div>
        <div className="visual-panel-content">
          <div className="visual-badge">
            <Flame size={16} className="text-primary" />
            <span>Culinary Excellence</span>
          </div>

          <h2 className="visual-headline">
            Crafted with Passion. <br />
            Served with Elegance.
          </h2>

          <p className="visual-subtext">
            Experience our cloud-native kitchen with real-time order tracking, live kitchen updates, and gourmet dining.
          </p>

          <div className="visual-quote-card">
            <div className="quote-icon">
              <Award size={20} className="text-primary" />
            </div>
            <div>
              <p className="quote-text">
                "BistroByte delivers restaurant management at the speed of modern cloud microservices."
              </p>
              <span className="quote-author">Master Chef & Kitchen Operations</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Auth Form */}
      <div className="auth-form-panel">
        <div className="auth-card-inner">
          <div className="auth-header">
            <div className="auth-brand-badge">
              <UtensilsCrossed size={26} />
            </div>
            <span className="brand-tag-small">GOURMET MICROSERVICES</span>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">Sign in to your BistroByte account</p>
          </div>

          {error && (
            <div className="alert-box alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="customer@bistrobyte.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight size={18} style={{ marginLeft: '6px' }} />}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="demo-credentials-section">
            <span className="demo-label">Demo Quick Access</span>
            <div className="demo-buttons">
              <button
                type="button"
                id="demo-customer-btn"
                className="btn btn-demo"
                onClick={() => fillCredentials('customer@bistrobyte.com', 'customer123')}
                title="Customer credentials"
              >
                <UserCheck size={14} className="text-primary" />
                Customer
              </button>
              <button
                type="button"
                id="demo-staff-btn"
                className="btn btn-demo"
                onClick={() => fillCredentials('staff@bistrobyte.com', 'staff123')}
                title="Staff credentials"
              >
                <ChefHat size={14} className="text-primary" />
                Staff
              </button>
              <button
                type="button"
                id="demo-admin-btn"
                className="btn btn-demo"
                onClick={() => fillCredentials('admin@bistrobyte.com', 'admin123')}
                title="Admin credentials"
              >
                <ShieldCheck size={14} className="text-primary" />
                Admin
              </button>
            </div>
          </div>

          <div className="auth-footer">
            <p>
              Don't have an account yet?{' '}
              <Link to="/register" className="link-highlight">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
