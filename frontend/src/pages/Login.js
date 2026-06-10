import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';
import { STADIUM_HERO } from '../utils/sportsUtils';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fp-auth-page">
      <div className="fp-auth-visual">
        <img src={STADIUM_HERO} alt="" />
        <div className="fp-auth-visual__content">
          <h1>FIFA WORLD CUP 2030™</h1>
          <p style={{ fontSize: '16px', opacity: 0.9 }}>Official Ticketing Portal</p>
        </div>
      </div>
      <div className="fp-auth-form-side">
        <div className="fp-auth-card">
          <h2>Sign In</h2>
          <p className="sub">Access your tickets and booking account</p>
          {error && <div className="fp-form-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="fp-form-group">
              <label className="fp-form-label">Email</label>
              <input
                type="email"
                className="fp-form-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label">Password</label>
              <input
                type="password"
                className="fp-form-input"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter password"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="fp-btn fp-btn--primary" style={{ width: '100%' }}>
              {loading ? 'Signing in…' : 'Sign In'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
          <p className="fp-auth-footer">
            No account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
