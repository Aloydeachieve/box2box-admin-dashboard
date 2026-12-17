import { roleLabel } from '@/services/adminService';

/** Shared display helpers for activity feeds and session logs (admin details, account page). */

/** 15120 → "4hrs 12m" */
export const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}hrs` : `${h}hrs ${m}m`;
};

/** Groups items by calendar day ("June 02, 2025"), newest first, keeping API order inside a day. */
export function groupByDay<T extends { created_at: number }>(items: T[]) {
  const groups: { day: string; items: T[] }[] = [];
  for (const item of items) {
    const day = new Date(item.created_at * 1000).toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

export const timeOf = (unixSeconds: number) =>
  new Date(unixSeconds * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** "Mozilla/5.0 (Windows NT 10.0) ... Chrome/120" → "Chrome on Windows" */
export const describeDevice = (ua: string | null) => {
  if (!ua) return '';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : /Safari\//.test(ua)
            ? 'Safari'
            : ua.split(/[\s/]/)[0];
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad|iOS/.test(ua)
        ? 'iOS'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  return os ? `${browser} on ${os}` : browser;
};

/** login → "Logged in", logout → "Logged out", anything else in plain words */
export const sessionEventLabel = (type: string) => {
  const t = type.toLowerCase();
  if (t === 'logged_in' || t.includes('login') || t === 'created' || t === 'started') return 'Logged in';
  if (t === 'logged_out' || t.includes('logout')) return 'Logged out';
  if (t.includes('revok')) return 'Session ended';
  if (t.includes('expir')) return 'Session expired';
  return roleLabel(type);
};

