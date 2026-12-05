/**
 * Launch ("Premiere") settings — all controlled by environment variables in Vercel:
 *
 *   LAUNCH_AT       ISO date-time of the reveal, e.g. 2026-12-06T19:00:00+05:30.
 *                   While it's in the future, every page shows the premiere countdown.
 *                   Unset / past → the normal site (the countdown can never reappear on its own).
 *   PREVIEW_SECRET  Optional. Visiting any page with ?preview=<secret> lets you see the real
 *                   site during the countdown (stored in a cookie on that browser).
 *
 * Demo (no env needed, never locks the site): /premiere?demo=60  → a 60-second test run.
 */
export const PREVIEW_COOKIE = "bhk_preview";
export const MAX_DEMO_SECONDS = 3600;

export function getLaunchAt(): number | null {
  const raw = process.env.LAUNCH_AT?.trim();
  if (!raw) return null;
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : null;
}

export function isPrelaunch(now = Date.now()): boolean {
  const t = getLaunchAt();
  return t !== null && now < t;
}

export function formatLaunchTime(ts: number): string {
  return new Date(ts).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Current server time (a function so server components can read it after `connection()`). */
export function currentTime(): number {
  return Date.now();
}
