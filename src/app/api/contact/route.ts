import { Resend } from "resend";
import { site } from "@/lib/site";
import { HONEYPOT_FIELD, MIN_FILL_TIME_MS, validateContact, type ContactPayload } from "@/lib/contact";

// Environment variables (set in Vercel → Settings → Environment Variables, and in .env.local for local dev):
//   RESEND_API_KEY      required — from https://resend.com/api-keys
//   CONTACT_TO_EMAIL    optional — where enquiries go (defaults to site.email)
//   CONTACT_FROM_EMAIL  optional — sender; must be on a domain verified in Resend.
//                       Defaults to Resend's test sender, which can only deliver
//                       to the email address the Resend account was created with.

const DEFAULT_FROM = `${site.name} Website <onboarding@resend.dev>`;

// Best-effort rate limit: 5 submissions per IP per 10 minutes. On serverless this is per
// instance (memory isn't shared), so it slows bursts rather than being a hard guarantee.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmail(d: ContactPayload) {
  const rows: [string, string][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Phone", d.phone || "—"],
    ["Trade name", d.tradeName || "—"],
    ["Enquiry type", d.inquiryType],
  ];

  const text = [
    `New enquiry from the ${site.name} website`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message:",
    d.message,
    "",
    "— Reply to this email to respond directly to the sender.",
  ].join("\n");

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#1f1f1f">
    <h2 style="margin:0 0 16px">New enquiry from the ${escapeHtml(site.name)} website</h2>
    <table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">
      ${rows
        .map(
          ([k, v]) => `<tr>
        <td style="border:1px solid #e5e5e5;background:#fafafa;font-weight:bold;width:140px">${k}</td>
        <td style="border:1px solid #e5e5e5">${escapeHtml(v)}</td>
      </tr>`,
        )
        .join("")}
    </table>
    <h3 style="margin:24px 0 8px">Message</h3>
    <div style="white-space:pre-wrap;border:1px solid #e5e5e5;padding:12px;font-size:14px;line-height:1.5">${escapeHtml(d.message)}</div>
    <p style="margin-top:24px;font-size:12px;color:#777">Reply to this email to respond directly to ${escapeHtml(d.name)}.</p>
  </div>`;

  return { text, html };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Spam check 1: honeypot. Bots fill every field; humans never see this one.
  // Pretend success so bots don't learn they were caught.
  if (typeof body[HONEYPOT_FIELD] === "string" && body[HONEYPOT_FIELD].trim() !== "") {
    return Response.json({ ok: true });
  }

  // Spam check 2: submitted impossibly fast after the form loaded.
  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return Response.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json(
      { ok: false, error: "Too many messages from you recently. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  const result = validateContact(body);
  if (!result.ok) {
    return Response.json(
      { ok: false, error: "Please fix the highlighted fields.", fieldErrors: result.errors },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set — cannot send enquiry email.");
    return Response.json(
      { ok: false, error: "Something went wrong and your message wasn't sent. Please try again later." },
      { status: 500 },
    );
  }

  const data = result.data;
  const { text, html } = buildEmail(data);

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
      to: process.env.CONTACT_TO_EMAIL || site.email,
      replyTo: data.email,
      subject: `New enquiry from ${data.name}${data.tradeName ? ` – ${data.tradeName}` : ""} (${data.inquiryType})`,
      text,
      html,
    });

    if (error) {
      console.error("[contact] Resend rejected the email:", error);
      return Response.json(
        { ok: false, error: "Something went wrong and your message wasn't sent. Please try again or email us directly." },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("[contact] Failed to send enquiry email:", err);
    return Response.json(
      { ok: false, error: "Something went wrong and your message wasn't sent. Please try again or email us directly." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
