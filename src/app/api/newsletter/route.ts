import { site } from "@/lib/site";
import { HONEYPOT_FIELD, isValidEmail } from "@/lib/contact";
import {
  GENERIC_SEND_ERROR,
  SUBJECT_PREFIX,
  clientIp,
  createRateLimiter,
  escapeHtml,
  sendNotification,
} from "@/lib/email-server";

// Newsletter sign-ups are emailed to the business inbox with a "[Newsletter]" subject,
// so they're easy to tell apart from "[Enquiry]" emails (and to filter into a label).
// See src/lib/email-server.ts for the environment variables this needs.

/** A single email field takes a second to fill; anything faster is a bot. */
const MIN_FILL_TIME_MS = 1500;
const PAGE_NAMES: Record<string, string> = { "/": "Home page", "/contact": "Contact page" };

// 3 sign-ups per IP per 10 minutes (best effort).
const isRateLimited = createRateLimiter(3, 10 * 60 * 1000);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Spam checks: honeypot filled, or submitted impossibly fast. Pretend success so bots learn nothing.
  if (typeof body[HONEYPOT_FIELD] === "string" && body[HONEYPOT_FIELD].trim() !== "") {
    return Response.json({ ok: true });
  }
  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return Response.json({ ok: true });
  }

  if (isRateLimited(clientIp(request))) {
    return Response.json(
      { ok: false, error: "Too many attempts. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!isValidEmail(email)) {
    return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  const page = typeof body.page === "string" ? body.page : "";
  const source = PAGE_NAMES[page] ?? "Website";
  const when = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

  const text = [
    `New newsletter sign-up on the ${site.name} website`,
    "",
    `Email: ${email}`,
    `Signed up from: ${source}`,
    `Date: ${when} IST`,
    "",
    "They asked to receive updates on new flavours, offers, and where to find us.",
  ].join("\n");

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#1f1f1f">
    <h2 style="margin:0 0 16px">New newsletter sign-up</h2>
    <table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">
      <tr><td style="border:1px solid #e5e5e5;background:#fafafa;font-weight:bold;width:140px">Email</td>
          <td style="border:1px solid #e5e5e5"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
      <tr><td style="border:1px solid #e5e5e5;background:#fafafa;font-weight:bold">Signed up from</td>
          <td style="border:1px solid #e5e5e5">${escapeHtml(source)}</td></tr>
      <tr><td style="border:1px solid #e5e5e5;background:#fafafa;font-weight:bold">Date</td>
          <td style="border:1px solid #e5e5e5">${escapeHtml(when)} IST</td></tr>
    </table>
    <p style="margin-top:24px;font-size:12px;color:#777">They asked to receive updates on new flavours, offers, and where to find ${escapeHtml(site.name)}.</p>
  </div>`;

  const sent = await sendNotification({
    tag: "newsletter",
    replyTo: email,
    subject: `${SUBJECT_PREFIX.newsletter} New subscriber: ${email}`,
    text,
    html,
  });
  if (!sent) {
    return Response.json({ ok: false, error: GENERIC_SEND_ERROR.replace("your message", "your sign-up") }, { status: 502 });
  }

  return Response.json({ ok: true });
}
