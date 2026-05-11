import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          {/*<div style={{ fontSize: 48, marginBottom: 8 }}>📦</div>*/}
          <h1 className="auth-title">InvenTrack</h1>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-control" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" placeholder="••••••••"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? ' Signing in...' : ' Sign In'}
          </button>
        </form>
        <div className="divider" />
        <p className="text-sm text-muted" style={{ textAlign: 'center' }}>
          Don't have an account? <Link to="/register" className="text-primary">Register</Link>
        </p>
        {/*<div style={{ marginTop: 16, padding: 12, background: 'var(--bg3)', borderRadius: 8 }}>
          <p className="text-xs text-muted" style={{ marginBottom: 4 }}>Demo credentials:</p>
          <p className="text-xs mono">admin@demo.com / admin123</p>
        </div>*/}
      </div>
    </div>
  );
}
