'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Mail, Eye, EyeOff } from 'lucide-react';
import { login } from '@/services/authService';
import { ApiError, getApiErrorMessage } from '@/lib/api/errors';
import { DEV_LOGIN_BYPASS, startDevSession, useSession } from '@/lib/auth/session';

/** Keeps ?next=/some/page through the 2FA step, so the admin lands where they were going. */
function getNextQuery() {
  if (typeof window === 'undefined') return '';
  const next = new URLSearchParams(window.location.search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') ? `?next=${encodeURIComponent(next)}` : '';
}

/** The page to open after logging in: ?next= if present, otherwise the dashboard. */
function getNextPath() {
  return new URLSearchParams(getNextQuery().slice(1)).get('next') || '/dashboard';
}

export default function LoginPage() {
  const router = useRouter();
  const session = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [justActivated, setJustActivated] = useState(false);

  // Coming from the invite page (/admin/activate): tell the new admin what to do next.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address bar
    setJustActivated(new URLSearchParams(window.location.search).get('activated') === '1');
  }, []);

  // Already logged in: skip the login page.
  useEffect(() => {
    if (session) router.replace(getNextPath());
  }, [session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() && !password) {
      // DEVELOPMENT ONLY: an empty form skips the API and opens the dashboard (see DEV_LOGIN_BYPASS).
      // startDevSession() logs in; the "already logged in" effect above then opens the next page.
      if (startDevSession()) return;
    }
    if (!email.trim() || !password) {
      setError('Enter your email address and password.');
      return;
    }

    setIsLoading(true);
    try {
      // Step 1 of 2: email + password → challenge for the 2FA step (POST /v1/admin/auth/login)
      await login(email, password);
      // Both cases continue on the 2FA page: it shows the QR setup first when enrollment is required.
      router.push(`/login/2fa${getNextQuery()}`);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? 'Incorrect email or password.'
          : getApiErrorMessage(err, 'Login failed. Please try again.'),
      );
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ maxWidth: '360px', width: '100%', margin: '0 auto' }}>
        {/* Header from Figma */}
        <h1
          style={{
            fontFamily: 'var(--font-outfit), sans-serif',
            fontSize: '28px',
            fontWeight: 700,
            color: '#FFFFFF',
            marginBottom: '6px',
            letterSpacing: '-0.02em',
          }}
        >
          Welcome back,
        </h1>
        <p
          style={{
            fontSize: '13px',
            color: '#8E8E93',
            marginBottom: '32px',
          }}
        >
          Enter your email address and password
        </p>

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Email Address Input */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#1E1E22',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '10px 14px',
              position: 'relative',
              transition: 'border-color 0.2s',
            }}
          >
            <label
              style={{
                fontSize: '11px',
                color: '#8E8E93',
                marginBottom: '4px',
                fontWeight: 500,
              }}
            >
              Email address
            </label>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <input
                type="email"
                required={!DEV_LOGIN_BYPASS}
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@box2box.ng"
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  width: '100%',
                  fontFamily: 'inherit',
                }}
              />
              <Mail size={16} color="#71717A" style={{ marginLeft: '8px', flexShrink: 0 }} />
            </div>
          </div>

          {/* Password Input */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#1E1E22',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '10px 14px',
              position: 'relative',
              transition: 'border-color 0.2s',
            }}
          >
            <label
              style={{
                fontSize: '11px',
                color: '#8E8E93',
                marginBottom: '4px',
                fontWeight: 500,
              }}
            >
              Password
            </label>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required={!DEV_LOGIN_BYPASS}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  width: '100%',
                  fontFamily: 'inherit',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  color: '#71717A',
                  marginLeft: '8px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {justActivated && !error && (
            <p role="status" style={{ margin: 0, fontSize: '13px', color: '#34C759', lineHeight: 1.4 }}>
              Your account is active. Log in with your email and new password, then set up Google Authenticator.
            </p>
          )}

          {error && (
            <p role="alert" style={{ margin: 0, fontSize: '13px', color: '#F87171', lineHeight: 1.4 }}>
              {error}
            </p>
          )}

          {/* Yellow Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              height: '46px',
              backgroundColor: '#F5C842',
              color: '#000000',
              border: 'none',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: isLoading ? 'wait' : 'pointer',
              opacity: isLoading ? 0.8 : 1,
              marginTop: '8px',
              transition: 'all 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#F7D25A')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#F5C842')}
          >
            {isLoading ? 'Verifying...' : 'Login'}
          </button>

          {/* Forgot Password Link */}
          <div style={{ textAlign: 'center', marginTop: '6px' }}>
            <Link
              href="/forgot-password"
              style={{
                color: '#8E8E93',
                fontSize: '13px',
                textDecoration: 'none',
                transition: 'color 0.2s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseOut={(e) => (e.currentTarget.style.color = '#8E8E93')}
            >
              Forgot password
            </Link>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
