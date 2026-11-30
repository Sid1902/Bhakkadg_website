import { Resend } from "resend";
import { site } from "@/lib/site";

// Shared by the /api/contact and /api/newsletter routes.
//
// Environment variables (Vercel → Settings → Environment Variables, and .env.local for local dev):
//   RESEND_API_KEY      required — from https://resend.com/api-keys
//   CONTACT_TO_EMAIL    optional — where notifications go (defaults to site.email)
//   CONTACT_FROM_EMAIL  optional — sender; must be on a domain verified in Resend.
//                       Defaults to Resend's test sender, which can only deliver
//                       to the email address the Resend account was created with.

const DEFAULT_FROM = `${site.name} Website <onboarding@resend.dev>`;

/** Subject prefixes so enquiries and newsletter sign-ups are easy to tell apart / filter in the inbox. */
export const SUBJECT_PREFIX = {
  enquiry: "[Enquiry]",
  newsletter: "[Newsletter]",
} as const;

export const GENERIC_SEND_ERROR =
  "Something went wrong and your message wasn't sent. Please try again or email us directly.";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/**
 * Best-effort in-memory rate limiter. On serverless this is per instance (memory isn't
 * shared), so it slows bursts rather than being a hard guarantee.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return function isLimited(key: string): boolean {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear();
    return recent.length > limit;
  };
}

/** Sends a notification email to the business inbox. Returns true on success. */
export async function sendNotification(opts: {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  tag: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error(`[${opts.tag}] RESEND_API_KEY is not set — cannot send email.`);
    return false;
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
      to: process.env.CONTACT_TO_EMAIL || site.email,
      replyTo: opts.replyTo,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    });
    if (error) {
      console.error(`[${opts.tag}] Resend rejected the email:`, error);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[${opts.tag}] Failed to send email:`, err);
    return false;
  }
}
