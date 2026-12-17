'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth/session';
import { sendHeartbeat } from '@/services/authService';
import { canSee, sectionForPath, useAdminAccess } from '@/lib/auth/permissions';

const HEARTBEAT_INTERVAL_MS = 60_000;

/**
 * Protects every dashboard page (wrapped around the (admin) route group).
 * Logged out → redirect to /login?next=<this page>. Logged in → render the page,
 * and send the presence heartbeat every 60 seconds so this admin shows as "Online".
 * A page outside this admin's permissions sends them to /dashboard.
 */
export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const access = useAdminAccess();
  const allowed = canSee(access, sectionForPath(pathname));

  useEffect(() => {
    if (session === null) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [session, router, pathname]);

  useEffect(() => {
    if (session && !access.loading && !allowed) router.replace('/dashboard');
  }, [session, access.loading, allowed, router]);

  useEffect(() => {
    // The development empty-form login has no real token, so there is nothing to heartbeat.
    if (!session || session.devBypass) return;
    // A 401 here ends the session through the API client; other failures are ignored.
    const beat = () => sendHeartbeat().catch(() => {});
    beat();
    const id = window.setInterval(beat, HEARTBEAT_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [session]);

  // undefined = still reading browser storage, null = logged out (redirecting).
  // Also wait for the admin's permissions, so a page they can't open never flashes on screen.
  if (!session || access.loading || !allowed) {
    return <div style={{ minHeight: '100vh', backgroundColor: '#0D0D0E' }} />;
  }

  return <>{children}</>;
};
