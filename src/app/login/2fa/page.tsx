'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Smartphone, ArrowLeft, Copy, Check } from 'lucide-react';
import { getMfaEnrollment, verifyMfa, type MfaEnrollmentResponse } from '@/services/authService';
import { ApiError, getApiErrorMessage } from '@/lib/api/errors';
import { getChallenge } from '@/lib/auth/session';

/** Where to go after login: ?next=/some/page if it is a dashboard path, otherwise /dashboard. */
function getNextPath() {
  const next = new URLSearchParams(window.location.search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login') ? next : '/dashboard';
}

export default function TwoFactorPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // First-time setup (login returned enrollment_required: true): QR + setup key from POST /mfa/enrollment
  const [isSetup, setIsSetup] = useState(false);
  const [enrollment, setEnrollment] = useState<MfaEnrollmentResponse | null>(null);
  const [keyCopied, setKeyCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  // One-time recovery codes returned after a successful verify: shown once before continuing
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [codesCopied, setCodesCopied] = useState(false);

  // This page only works right after step 1. Without a live challenge, start again at /login.
  useEffect(() => {
    const challenge = getChallenge();
    if (!challenge) {
      router.replace('/login');
      return;
    }
    if (!challenge.enrollmentRequired) return;
    let cancelled = false;
    getMfaEnrollment()
      .then((data) => {
        if (cancelled) return;
        setIsSetup(true);
        setEnrollment(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setIsSetup(true);
        setError(
          err instanceof ApiError && err.status === 401
            ? 'This login has expired. Go back to login and enter your email and password again.'
            : getApiErrorMessage(err, 'Could not load the authenticator setup. Go back to login and try again.'),
        );
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Countdown for the 5-minute login challenge (setup must be finished before it ends)
  useEffect(() => {
    const tick = () => {
      const challenge = getChallenge();
      setSecondsLeft(challenge ? Math.max(0, Math.round((challenge.expiresAt - Date.now()) / 1000)) : 0);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const copyText = async (text: string, done: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      done();
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setIsLoading(true);
    try {
      // Step 2 of 2: authenticator code → access token (POST /v1/admin/auth/mfa/verify)
      const data = await verifyMfa(code);
      if (data.backup_codes && data.backup_codes.length > 0) {
        // Show the recovery codes once; the admin continues from that screen
        setBackupCodes(data.backup_codes);
        setIsLoading(false);
        return;
      }
      router.replace(getNextPath());
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? 'That code is incorrect or has expired. Check your authenticator app and try again.'
          : getApiErrorMessage(err, 'Verification failed. Please try again.'),
      );
      setIsLoading(false);
      // The 5-minute challenge is gone (expired or too many tries): back to step 1.
      if (!getChallenge()) setTimeout(() => router.replace('/login'), 1500);
    }
  };

  return (
    <AuthLayout>
      <div style={{ maxWidth: '360px', width: '100%', margin: '0 auto' }}>
        {/* Header from Figma Desktop - Login - 2fa */}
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
          {backupCodes ? 'Save your backup codes' : isSetup ? 'Set up your 2FA app' : 'Confirm it is you!'}
        </h1>
        <p
          style={{
            fontSize: '13px',
            color: '#8E8E93',
            marginBottom: '32px',
          }}
        >
          {backupCodes
            ? 'Each code works once if you lose your phone. Keep them somewhere safe; they will not be shown again.'
            : isSetup
              ? 'Scan the QR code with Google Authenticator (or any authenticator app), then enter the 6-digit code it shows.'
              : 'Enter code from your 2FA app'}
        </p>

        {/* Backup codes (shown once after a successful verify) */}
        {backupCodes && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                padding: '14px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                backgroundColor: '#1E1E22',
                fontFamily: 'ui-monospace, Consolas, monospace',
                fontSize: '13px',
                color: '#FFFFFF',
              }}
            >
              {backupCodes.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => copyText(backupCodes.join('\n'), () => setCodesCopied(true))}
              style={{
                height: '40px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {codesCopied ? <Check size={14} /> : <Copy size={14} />}
              {codesCopied ? 'Copied' : 'Copy codes'}
            </button>
            <button
              type="button"
              onClick={() => router.replace(getNextPath())}
              style={{
                width: '100%',
                height: '46px',
                backgroundColor: '#F5C842',
                color: '#000000',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              I have saved them, continue
            </button>
          </div>
        )}

        {/* First-time setup: QR code + setup key */}
        {!backupCodes && isSetup && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
            {enrollment ? (
              <>
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '12px', lineHeight: 0 }}>
                  {/* Rendered as an image so the SVG from the API can't run anything */}
                  <img
                    src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
                      enrollment.qr_svg.includes('xmlns=')
                        ? enrollment.qr_svg
                        : enrollment.qr_svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'),
                    )}`}
                    alt="QR code for your authenticator app"
                    width={180}
                    height={180}
                  />
                </div>
                <div style={{ width: '100%', fontSize: '12px', color: '#8E8E93', textAlign: 'center' }}>
                  Can&apos;t scan? Enter this key in the app:
                </div>
                <button
                  type="button"
                  onClick={() => copyText(enrollment.setup_key, () => setKeyCopied(true))}
                  title="Copy setup key"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    backgroundColor: '#1E1E22',
                    color: '#FFFFFF',
                    fontFamily: 'ui-monospace, Consolas, monospace',
                    fontSize: '12.5px',
                    letterSpacing: '0.06em',
                    wordBreak: 'break-all',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    textAlign: 'left',
                  }}
                >
                  <span>{enrollment.setup_key}</span>
                  {keyCopied ? <Check size={14} color="#22C55E" /> : <Copy size={14} color="#8E8E93" />}
                </button>
              </>
            ) : (
              !error && <div style={{ fontSize: '13px', color: '#8E8E93', padding: '40px 0' }}>Loading QR code…</div>
            )}
            {secondsLeft !== null && (
              <div style={{ fontSize: '12px', color: secondsLeft < 60 ? '#F87171' : '#8E8E93' }}>
                {secondsLeft > 0
                  ? `Finish within ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`
                  : 'Time is up. Go back to login and start again.'}
              </div>
            )}
          </div>
        )}

        {/* 2FA Form */}
        {!backupCodes && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 2FA Code Input Field */}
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
              2FA code
            </label>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <input
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit code"
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  width: '100%',
                  fontFamily: 'inherit',
                  letterSpacing: '0.15em',
                }}
              />
              <Smartphone size={16} color="#71717A" style={{ marginLeft: '8px', flexShrink: 0 }} />
            </div>
          </div>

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
            {isLoading ? 'Authenticating...' : isSetup ? 'Verify and log in' : 'Login'}
          </button>

          {/* Return to Login link */}
          <div style={{ textAlign: 'center', marginTop: '6px' }}>
            <Link
              href="/login"
              style={{
                color: '#8E8E93',
                fontSize: '13px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseOut={(e) => (e.currentTarget.style.color = '#8E8E93')}
            >
              <ArrowLeft size={13} />
              <span>Back to login</span>
            </Link>
          </div>
        </form>
        )}
      </div>
    </AuthLayout>
  );
}
