import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  EyeIcon,
  EyeOffIcon,
  AlertIcon,
  SunIcon,
  MoonIcon,
} from '../components/Icons';
import PPMSLogo from '../components/PPMSLogo';
import Badge from '../components/ui/Badge';

const Login = () => {
  const { login, loading } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please enter email and password.');
      return;
    }
    const result = await login(form.email, form.password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-theme-toggle">
        <button
          type="button"
          onClick={toggleTheme}
          className="ui-button ui-button-secondary ui-button-sm"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
          <span>{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      <div className="auth-container">
        <div className="auth-header">
          <div style={{ marginBottom: 10 }}>
            <PPMSLogo variant="full" size="lg" showSubtitle={false} />
          </div>
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Petrol Pump Management System
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
            Commercial Fuel &amp; Sales Operations
          </p>
        </div>

        <div className="auth-card">
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: 'var(--text-primary)' }}>
            Welcome back
          </h2>
          <p style={{ margin: '4px 0 22px', fontSize: 13.5, color: 'var(--text-muted)' }}>
            Sign in to your account to continue
          </p>

          {error && (
            <div className="auth-alert" role="alert">
              <AlertIcon size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="login-email" className="ui-label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@petrolpump.com"
                autoComplete="email"
                className="ui-input"
              />
            </div>

            <div style={{ marginBottom: 22 }}>
              <label htmlFor="login-password" className="ui-label">
                Password
              </label>
              <div className="auth-password-wrap">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="ui-input"
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="auth-password-toggle"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ui-button ui-button-primary"
              style={{ width: '100%', padding: '11px 16px', fontSize: 14.5 }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-demo-box">
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
              Demo Credentials
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Badge variant="primary">Admin</Badge>
                <span className="ui-mono" style={{ fontSize: 12 }}>
                  admin@petrolpump.com / Admin@123
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Badge variant="success">Staff</Badge>
                <span className="ui-mono" style={{ fontSize: 12 }}>
                  staff1@petrolpump.com / Staff@123
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
