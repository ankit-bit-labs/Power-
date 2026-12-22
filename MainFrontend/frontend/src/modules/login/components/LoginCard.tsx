import React, { useEffect, useState } from 'react';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  CheckIcon,
  EyeOffIcon,
  EyeOpenIcon,
  LockIcon,
  MailIcon,
  MiniKonarkWheelIcon,
  UserIcon,
} from './Icons';

type AuthMode = 'login' | 'register' | 'forgot' | 'authenticated';

interface StoredAccount {
  fullName: string;
  identifier: string;
  password: string;
}

const STORAGE_REMEMBER_KEY = 'konark_remembered_user';
const STORAGE_ACCOUNTS_KEY = 'konark_local_accounts';

const loadRememberedUser = (): string => {
  try {
    return window.localStorage.getItem(STORAGE_REMEMBER_KEY) || '';
  } catch {
    return '';
  }
};

const loadAccounts = (): StoredAccount[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveAccounts = (accounts: StoredAccount[]): void => {
  try {
    window.localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota / privacy mode issues
  }
};

export const LoginCard: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);

  // Registration fields
  const [fullName, setFullName] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  // Feedback & session state
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeUser, setActiveUser] = useState<{ name: string; identifier: string; remembered: boolean } | null>(null);

  useEffect(() => {
    const saved = loadRememberedUser();
    if (saved) {
      setIdentifier(saved);
      setRememberMe(true);
    }
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanId = identifier.trim();
    if (!cleanId) {
      setErrorMessage('Please enter your email or username.');
      return;
    }
    if (password.length < 4) {
      setErrorMessage('Please enter a password of at least 4 characters.');
      return;
    }

    setIsSubmitting(true);

    window.setTimeout(() => {
      const accounts = loadAccounts();
      const matched = accounts.find(
        (acc) => acc.identifier.toLowerCase() === cleanId.toLowerCase()
      );

      if (matched && matched.password !== password) {
        setIsSubmitting(false);
        setErrorMessage('Incorrect password for this saved account.');
        return;
      }

      try {
        if (rememberMe) {
          window.localStorage.setItem(STORAGE_REMEMBER_KEY, cleanId);
        } else {
          window.localStorage.removeItem(STORAGE_REMEMBER_KEY);
        }
      } catch {
        // Ignore storage write errors
      }

      const displayName =
        matched?.fullName ||
        (cleanId.includes('@')
          ? cleanId.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
          : cleanId);

      setIsSubmitting(false);
      setActiveUser({ name: displayName, identifier: cleanId, remembered: rememberMe });
      setMode('authenticated');
      setPassword('');
    }, 520);
  };

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanName = fullName.trim();
    const cleanId = identifier.trim();

    if (cleanName.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!cleanId || cleanId.length < 3) {
      setErrorMessage('Please enter a valid email or username.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Choose a password with at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    window.setTimeout(() => {
      const existing = loadAccounts();
      const alreadyExists = existing.some(
        (acc) => acc.identifier.toLowerCase() === cleanId.toLowerCase()
      );

      if (alreadyExists) {
        setIsSubmitting(false);
        setErrorMessage('An account with that email or username already exists.');
        return;
      }

      saveAccounts([...existing, { fullName: cleanName, identifier: cleanId, password }]);
      try {
        if (rememberMe) {
          window.localStorage.setItem(STORAGE_REMEMBER_KEY, cleanId);
        }
      } catch {
        // Ignore storage write errors
      }

      setIsSubmitting(false);
      setActiveUser({ name: cleanName, identifier: cleanId, remembered: rememberMe });
      setMode('authenticated');
      setPassword('');
      setConfirmPassword('');
      setFullName('');
    }, 560);
  };

  const handleForgotSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanId = identifier.trim();
    if (!cleanId) {
      setErrorMessage('Enter the email or username associated with your account.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSuccessMessage(`A password reset link preview has been sent for ${cleanId}.`);
    }, 520);
  };

  const handleSignOut = () => {
    setActiveUser(null);
    const saved = loadRememberedUser();
    setIdentifier(saved);
    setRememberMe(Boolean(saved));
    switchMode('login');
  };

  return (
    <section className="login-card" aria-label="Konark Account Access">
      {/* Subtle inner glass sheen along top edge */}
      <div className="login-card-sheen" aria-hidden="true" />

      {/* Brand Lockup */}
      <header className="login-header">
        <h1 className="konark-wordmark">KONARK</h1>

        <div className="konark-divider" aria-hidden="true">
          <span className="konark-divider-line konark-divider-line--left" />
          <MiniKonarkWheelIcon className="konark-divider-emblem" />
          <span className="konark-divider-line konark-divider-line--right" />
        </div>

        <p className="konark-subtitle">
          {mode === 'register'
            ? 'Create your account to begin the journey'
            : mode === 'forgot'
            ? 'Recover access to your Konark account'
            : mode === 'authenticated'
            ? 'Welcome back to the heritage platform'
            : 'Where Ancient Heritage Meets Modern Technology'}
        </p>
      </header>

      {/* Inline Feedback Banners */}
      {errorMessage && (
        <div className="auth-feedback auth-feedback--error" role="alert">
          <AlertCircleIcon className="auth-feedback-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="auth-feedback auth-feedback--success" role="status">
          <CheckCircleIcon className="auth-feedback-icon" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* LOGIN VIEW */}
      {mode === 'login' && (
        <form className="login-form" onSubmit={handleLoginSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="login-identifier" className="sr-only">
              Email or Username
            </label>
            <div className="input-shell">
              <MailIcon className="input-leading-icon" />
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="Enter your email or username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                aria-invalid={Boolean(errorMessage && !identifier.trim())}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="login-password" className="sr-only">
              Password
            </label>
            <div className="input-shell">
              <LockIcon className="input-leading-icon" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                aria-invalid={Boolean(errorMessage && password.length < 4)}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOpenIcon className="password-toggle-icon" />
                ) : (
                  <EyeOffIcon className="password-toggle-icon" />
                )}
              </button>
            </div>
          </div>

          <div className="form-options-row">
            <label className="remember-control">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="remember-native-input"
              />
              <span className={`remember-box ${rememberMe ? 'remember-box--checked' : ''}`} aria-hidden="true">
                {rememberMe && <CheckIcon className="remember-check-svg" />}
              </span>
              <span className="remember-label">Remember Me</span>
            </label>

            <button
              type="button"
              className="forgot-link"
              onClick={() => switchMode('forgot')}
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isSubmitting}
          >
            <span className="login-submit-shine" aria-hidden="true" />
            <span className="login-submit-text">
              {isSubmitting ? 'SIGNING IN...' : 'LOGIN'}
            </span>
          </button>

          <p className="card-footer-prompt">
            <span>Don&apos;t have an account?</span>{' '}
            <button
              type="button"
              className="footer-gold-link"
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </p>
        </form>
      )}

      {/* REGISTER VIEW */}
      {mode === 'register' && (
        <form className="login-form" onSubmit={handleRegisterSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="register-fullname" className="sr-only">
              Full Name
            </label>
            <div className="input-shell">
              <UserIcon className="input-leading-icon" />
              <input
                id="register-fullname"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="register-identifier" className="sr-only">
              Email or Username
            </label>
            <div className="input-shell">
              <MailIcon className="input-leading-icon" />
              <input
                id="register-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="Enter your email or username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="register-password" className="sr-only">
              Password
            </label>
            <div className="input-shell">
              <LockIcon className="input-leading-icon" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create password (min 6 chars)"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOpenIcon className="password-toggle-icon" />
                ) : (
                  <EyeOffIcon className="password-toggle-icon" />
                )}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="register-confirm" className="sr-only">
              Confirm Password
            </label>
            <div className="input-shell">
              <LockIcon className="input-leading-icon" />
              <input
                id="register-confirm"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                aria-pressed={showConfirmPassword}
              >
                {showConfirmPassword ? (
                  <EyeOpenIcon className="password-toggle-icon" />
                ) : (
                  <EyeOffIcon className="password-toggle-icon" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isSubmitting}
          >
            <span className="login-submit-shine" aria-hidden="true" />
            <span className="login-submit-text">
              {isSubmitting ? 'CREATING...' : 'CREATE ACCOUNT'}
            </span>
          </button>

          <p className="card-footer-prompt">
            <span>Already have an account?</span>{' '}
            <button
              type="button"
              className="footer-gold-link"
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
          </p>
        </form>
      )}

      {/* FORGOT PASSWORD VIEW */}
      {mode === 'forgot' && (
        <form className="login-form" onSubmit={handleForgotSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="forgot-identifier" className="sr-only">
              Email or Username
            </label>
            <div className="input-shell">
              <MailIcon className="input-leading-icon" />
              <input
                id="forgot-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="Enter your email or username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMessage) setErrorMessage('');
                  if (successMessage) setSuccessMessage('');
                }}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isSubmitting}
          >
            <span className="login-submit-shine" aria-hidden="true" />
            <span className="login-submit-text">
              {isSubmitting ? 'SENDING...' : 'SEND RESET LINK'}
            </span>
          </button>

          <div className="back-link-row">
            <button
              type="button"
              className="back-inline-btn"
              onClick={() => switchMode('login')}
            >
              <ArrowLeftIcon className="back-inline-icon" />
              <span>Back to Login</span>
            </button>
          </div>
        </form>
      )}

      {/* AUTHENTICATED WELCOME VIEW */}
      {mode === 'authenticated' && activeUser && (
        <div className="welcome-state">
          <div className="welcome-seal">
            <MiniKonarkWheelIcon className="welcome-seal-icon" />
          </div>
          <h2 className="welcome-heading">Welcome, {activeUser.name}</h2>
          <p className="welcome-account-meta">
            <span>{activeUser.identifier}</span>
            <span aria-hidden="true">·</span>
            <span>{activeUser.remembered ? 'Device remembered' : 'Standard session'}</span>
          </p>
          <p className="welcome-note">
            You are signed in to the local Konark preview session.
          </p>

          <button
            type="button"
            className="login-submit-btn"
            onClick={handleSignOut}
          >
            <span className="login-submit-shine" aria-hidden="true" />
            <span className="login-submit-text">SIGN OUT</span>
          </button>
        </div>
      )}
    </section>
  );
};
