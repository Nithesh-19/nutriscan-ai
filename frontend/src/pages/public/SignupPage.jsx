import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../services/api';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = password.length >= 8;
  const hasLetterAndNum = /[A-Za-z]/.test(password) && /\d/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!hasMinLen || !hasLetterAndNum) {
      setError('Password must be at least 8 characters and include both a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup(name.trim(), email.trim(), password);
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      const fieldErrors = err?.response?.data?.fieldErrors;
      if (fieldErrors) {
        const firstMsg = Object.values(fieldErrors)[0];
        setError(firstMsg);
      } else {
        setError(extractErrorMessage(err, 'Unable to create your account.'));
      }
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
        <span className="eyebrow">START YOUR LEDGER</span>
        <h1
          className="serif"
          style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3rem)', color: 'var(--color-forest)', marginTop: '12px', lineHeight: 1.1 }}
        >
          Understand every meal with confidence.
        </h1>
        <p style={{ marginTop: '14px', color: 'var(--color-text-secondary)' }}>
          Set up your personal nutrition workspace to analyze meal photos, edit portion sizes, and
          track daily macro targets.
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
            src="/images/fruits-vegetables.jpg"
            alt="Fresh seasonal fruits and vegetables harvest bowl"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: '36px', maxWidth: '470px', width: '100%', justifySelf: 'center' }}>
        <h2 className="serif" style={{ fontSize: '1.65rem', color: 'var(--color-forest)', marginBottom: '6px' }}>
          Create your account
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '22px' }}>
          Your personal nutrition goals and meal history stay private to you.
        </p>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '18px' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="field">
            <label htmlFor="signup-name">Full name</label>
            <input
              id="signup-name"
              type="text"
              className="input"
              placeholder="Ananya Rao"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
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
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              className="input"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px', fontSize: '0.78rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: hasMinLen ? 'var(--color-forest)' : 'var(--color-text-secondary)' }}>
                <Check size={13} /> At least 8 characters
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: hasLetterAndNum ? 'var(--color-forest)' : 'var(--color-text-secondary)' }}>
                <Check size={13} /> Contains at least one letter and one number
              </span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="signup-confirm">Confirm password</label>
            <input
              id="signup-confirm"
              type="password"
              className="input"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ marginTop: '4px' }}>
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <p style={{ marginTop: '22px', fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
