import { useState } from 'react';
import { api } from '../services/api';
import { Field } from '../components/UiPrimitives';

/**
 * Split-screen authentication view supporting factory Sign-in, Account Registration,
 * and one-click fill buttons for the seeded demo factory accounts.
 */
export default function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : {
              email: form.email,
              password: form.password,
              firstName: form.firstName,
              lastName: form.lastName,
              phoneNumber: form.phoneNumber,
              role: 'User',
            };

      const data = await api(endpoint, { method: 'POST', body, token: null });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  /** Pre-fills one of the two seeded demo factory accounts for rapid testing/presentations. */
  const useDemo = (email) =>
    setForm((current) => ({ ...current, email, password: 'Factory@123' }));

  return (
    <div className="auth-screen">
      {/* Left branding hero */}
      <div className="auth-left">
        <div className="brand-lockup brand-lockup-light">
          <div className="brand-mark">B</div>
          <div>
            <strong>badil</strong>
            <span>INDUSTRIAL EXCHANGE</span>
          </div>
        </div>

        <div className="auth-hero-copy">
          <div className="pill pill-light">CIRCULAR ECONOMY · MADE PRACTICAL</div>
          <h1>
            Waste less.
            <br />
            <em>Build more.</em>
          </h1>
          <p>
            A simple place for factories to exchange reusable industrial materials, reduce waste,
            and create value from what is left over.
          </p>
          <div className="auth-stat-row">
            <div>
              <strong>01</strong>
              <span>List materials</span>
            </div>
            <div>
              <strong>02</strong>
              <span>Find resources</span>
            </div>
            <div>
              <strong>03</strong>
              <span>Send a request</span>
            </div>
          </div>
        </div>

        <div className="auth-left-foot">
          MADE FOR A MORE RESOURCEFUL INDUSTRY <span>↗</span>
        </div>
      </div>

      {/* Right login / register form */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand-lockup">
            <div className="brand-mark">B</div>
            <div>
              <strong>badil</strong>
              <span>INDUSTRIAL EXCHANGE</span>
            </div>
          </div>

          <div className="auth-kicker">WELCOME TO BADIL</div>
          <h2>{mode === 'login' ? 'Sign in to your factory' : 'Create your factory account'}</h2>
          <p className="muted">
            {mode === 'login'
              ? 'Access your materials, listings, and requests.'
              : 'Join the marketplace and start exchanging resources.'}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'selected' : ''}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'selected' : ''}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create account
            </button>
          </div>

          <form onSubmit={submit} className="auth-form">
            {mode === 'register' && (
              <div className="form-grid two">
                <Field
                  label="First name"
                  value={form.firstName}
                  onChange={(value) => update('firstName', value)}
                  required
                />
                <Field
                  label="Last name"
                  value={form.lastName}
                  onChange={(value) => update('lastName', value)}
                  required
                />
              </div>
            )}

            <Field
              label="Work email"
              type="email"
              value={form.email}
              onChange={(value) => update('email', value)}
              placeholder="name@factory.com"
              required
            />

            {mode === 'register' && (
              <Field
                label="Phone number"
                value={form.phoneNumber}
                onChange={(value) => update('phoneNumber', value)}
                placeholder="+201012345678"
                required
              />
            )}

            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={(value) => update('password', value)}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
              required
            />

            {mode === 'register' && (
              <div className="field-hint">
                Use 8+ characters with uppercase, lowercase, number, and special character.
              </div>
            )}

            {error && <div className="form-error">{error}</div>}

            <button className="button button-primary button-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in to Badil' : 'Create account'}{' '}
              <span>↗</span>
            </button>
          </form>

          {mode === 'login' && (
            <div className="demo-logins">
              <div className="demo-label">QUICK DEMO ACCOUNTS</div>
              <div className="demo-buttons">
                <button type="button" onClick={() => useDemo('factory1@example.com')}>
                  Factory One
                </button>
                <button type="button" onClick={() => useDemo('factory2@example.com')}>
                  Factory Two
                </button>
              </div>
              <small>Factory@123 · seeded by the API on first run</small>
            </div>
          )}

          <div className="auth-terms">
            By continuing, you agree to use Badil for legitimate material exchange.
          </div>
        </div>
      </div>
    </div>
  );
}
