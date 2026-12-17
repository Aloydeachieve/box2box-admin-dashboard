'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { activateAdmin, isActivationToken, MIN_ADMIN_PASSWORD_LENGTH } from '@/services/authService';
import { ApiError, getApiErrorMessage } from '@/lib/api/errors';
import { clearSession } from '@/lib/auth/session';

/**
 * Admin invitation page: https://<dashboard>/admin/activate#token=<64 hex characters>
 *
 * A Super Admin creates an admin → the backend emails this link (valid 24 hours, one use)
 * → the new admin chooses a password here (POST /v1/admin/activation/complete)
 * → then sets up Google Authenticator on the 2FA screen (the backend requires it before any login works).
 */

const LINK_PROBLEM = 'This invite link has expired or was already used. Ask your Super Admin to send a new one.';

/**
 * The backend puts the token after a # (…/admin/activate#token=…), so it never reaches any server
 * or log. ?token= is still accepted. The token is then removed from the address bar, so it is not
 * left in the browser history or copied by accident.
 */
let readOnce: string | null = null;
function readToken() {
  if (typeof window === 'undefined') return '';
  // Remembered, because the address bar is cleared after the first read.
  if (readOnce) return readOnce;
  const fromHash = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token');
  const fromQuery = new URLSearchParams(window.location.search).get('token');
  const token = (fromHash || fromQuery || '').trim();
  if (token) {
    readOnce = token;
    window.history.replaceState(null, '', window.location.pathname);
  }
  return token;
}

const fieldBox: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#1E1E22',
  borderRadius: '10px',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  padding: '10px 14px',
};
const fieldLabel: React.CSSProperties = { fontSize: '11px', color: '#8E8E93', marginBottom: '4px', fontWeight: 500 };
const fieldInput: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  outline: 'none',
  color: '#FFFFFF',
  fontSize: '14px',
  width: '100%',
  fontFamily: 'inherit',
};
const eyeButton: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  color: '#71717A',
  marginLeft: '8px',
  display: 'flex',
  alignItems: 'center',
};

export default function ActivateAdminPage() {
  const router = useRouter();
  // Read after the first paint (the address bar is not available during server rendering).
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address bar
    setToken(readToken());
  }, []);

  const linkIsValid = token !== null && isActivationToken(token);
  const longEnough = password.length >= MIN_ADMIN_PASSWORD_LENGTH;
  const matches = password.length > 0 && password === confirm;
  const canSubmit = linkIsValid && longEnough && matches && !isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !token) return;
    setError('');
    setIsLoading(true);
    try {
      // Someone else may be logged in on this browser: log them out first.
      clearSession();
      const { goStraightTo2fa } = await activateAdmin(token, password);
      // The backend lets nobody into the dashboard before Google Authenticator is set up,
      // so the next stop is always the 2FA setup screen (via the login page while the API
      // returns no login challenge here).
      router.replace(goStraightTo2fa ? '/login/2fa' : '/login?activated=1');
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? LINK_PROBLEM
          : err instanceof ApiError && err.status === 429
            ? 'Too many tries. Please wait 5 minutes and try again.'
            : getApiErrorMessage(err, 'We could not activate your account. Please try again.'),
      );
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ maxWidth: '360px', width: '100%', margin: '0 auto' }}>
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
          Activate your account
        </h1>
        <p style={{ fontSize: '13px', color: '#8E8E93', marginBottom: '32px', lineHeight: 1.5 }}>
          You have been invited to the Box2Box admin dashboard. Choose a password to finish setting up your account.
        </p>

        {token !== null && !linkIsValid ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <p role="alert" style={{ margin: 0, fontSize: '13px', color: '#F87171', lineHeight: 1.5 }}>
              This invite link is not complete. Open the link from your invite email again, or ask your Super Admin
              to send a new one.
            </p>
            <Link href="/login" style={{ color: '#8E8E93', fontSize: '13px', textAlign: 'center' }}>
              Go to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={fieldBox}>
              <label htmlFor="new-password" style={fieldLabel}>
                New password
              </label>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={fieldInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={eyeButton}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={fieldBox}>
              <label htmlFor="confirm-password" style={fieldLabel}>
                Confirm password
              </label>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <input
                  id="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  style={fieldInput}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  style={eyeButton}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <ul style={{ margin: '-8px 0 0', paddingLeft: '18px', fontSize: '12px', lineHeight: 1.7 }}>
              <li style={{ color: longEnough ? '#34C759' : '#8E8E93' }}>
                At least {MIN_ADMIN_PASSWORD_LENGTH} characters
              </li>
              <li style={{ color: matches ? '#34C759' : '#8E8E93' }}>Both passwords match</li>
            </ul>

            {error && (
              <p role="alert" style={{ margin: 0, fontSize: '13px', color: '#F87171', lineHeight: 1.4 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              style={{
                width: '100%',
                height: '46px',
                backgroundColor: canSubmit || isLoading ? '#F5C842' : '#352F17',
                color: canSubmit || isLoading ? '#000000' : '#736B42',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: isLoading ? 'wait' : canSubmit ? 'pointer' : 'not-allowed',
                marginTop: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <Box2BoxPulsingBadge size={14} inverted={false} />
              {isLoading ? 'Activating...' : 'Activate account'}
            </button>

            <p style={{ margin: 0, fontSize: '12px', color: '#8E8E93', textAlign: 'center', lineHeight: 1.5 }}>
              Next, you will log in and set up Google Authenticator to protect your account.
            </p>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
