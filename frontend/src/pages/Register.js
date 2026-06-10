import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';
import { STADIUM_HERO } from '../utils/sportsUtils';

const Register = () => {
  const [formData, setFormData] = useState({ email: '', password: '', first_name: '', last_name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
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
          <p style={{ fontSize: '16px', opacity: 0.9 }}>Create your ticketing account</p>
        </div>
      </div>
      <div className="fp-auth-form-side">
        <div className="fp-auth-card">
          <h2>Create Account</h2>
          <p className="sub">Register to book World Cup tickets</p>
          {error && <div className="fp-form-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="fp-form-group">
                <label className="fp-form-label">First Name</label>
                <input className="fp-form-input" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} required />
              </div>
              <div className="fp-form-group">
                <label className="fp-form-label">Last Name</label>
                <input className="fp-form-input" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} required />
              </div>
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label">Email</label>
              <input type="email" className="fp-form-input" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label">Password</label>
              <input type="password" className="fp-form-input" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} minLength={6} required />
            </div>
            <button type="submit" disabled={loading} className="fp-btn fp-btn--primary" style={{ width: '100%' }}>
              {loading ? 'Creating…' : 'Register'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
          <p className="fp-auth-footer">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
