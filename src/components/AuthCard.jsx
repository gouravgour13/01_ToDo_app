'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AuthCard({ onError }) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, isConfigured } = useAuth();
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleGoogle() {
    onError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      onError(err.message || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    onError('');
    setSubmitting(true);
    try {
      if (isSignUpMode) {
        await signUpWithEmail(email.trim(), password);
      } else {
        await signInWithEmail(email.trim(), password);
      }
    } catch (err) {
      onError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card auth-card">
      <h2>{isSignUpMode ? 'Create your account' : 'Sign in to your account'}</h2>

      <button
        className="btn btn-google"
        type="button"
        onClick={handleGoogle}
        disabled={submitting || !isConfigured}
      >
        <span>Continue with Google</span>
      </button>

      <div className="divider">
        <span>or use email</span>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!isConfigured}
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            autoComplete={isSignUpMode ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={!isConfigured}
          />
        </label>

        <button className="btn btn-primary" type="submit" disabled={submitting || !isConfigured}>
          {isSignUpMode ? 'Create Account' : 'Sign In'}
        </button>
      </form>

      <p className="auth-switch">
        <span>{isSignUpMode ? 'Already have an account?' : "Don't have an account?"}</span>
        <button
          className="link-btn"
          type="button"
          onClick={() => {
            setIsSignUpMode((prev) => !prev);
            onError('');
          }}
        >
          {isSignUpMode ? 'Sign in' : 'Create one'}
        </button>
      </p>
    </section>
  );
}
