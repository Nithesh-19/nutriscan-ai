import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const expired = new URLSearchParams(location.search).get('expired') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || '/app/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Please verify your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="container"
      style={{
        paddingTop: '56px',
        paddingBottom: '88px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
        gap: '48px',
        alignItems: 'center',
      }}
    >
      <div style={{ maxWidth: '460px' }}>
        <span className="eyebrow">WELCOME BACK</span>
        <h1
          className="serif"
          style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3rem)', color: 'var(--color-forest)', marginTop: '12px', lineHeight: 1.1 }}
        >
          Sign in to your nutrition workspace.
        </h1>
        <p style={{ marginTop: '14px', color: 'var(--color-text-secondary)' }}>
          Continue logging meals, analyzing food photographs, and monitoring your daily macro targets.
        </p>

        <div
          style={{
            marginTop: '28px',
            borderRadius: '14px',
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
            aspectRatio: '16 / 10',
          }}
        >
          <img
            src="/images/idli-sambar.jpg"
            alt="Idli and sambar served on stoneware"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: '36px', maxWidth: '460px', width: '100%', justifySelf: 'center' }}>
        <h2 className="serif" style={{ fontSize: '1.65rem', color: 'var(--color-forest)', marginBottom: '6px' }}>
          Log in
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
          Enter your registered email and password.
        </p>

        {expired && !error && (
          <div className="alert alert-warn" style={{ marginBottom: '18px' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>Your session expired. Please log in again to continue.</span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '18px' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ marginTop: '4px' }}>
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" />
                Signing in...
              </>
            ) : (
              <>
                Log in
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <p style={{ marginTop: '22px', fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
          New to NutriScan AI?{' '}
          <Link to="/signup" style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
