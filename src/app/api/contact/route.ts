import { site } from "@/lib/site";
import { HONEYPOT_FIELD, MIN_FILL_TIME_MS, validateContact, type ContactPayload } from "@/lib/contact";
import {
  GENERIC_SEND_ERROR,
  SUBJECT_PREFIX,
  clientIp,
  createRateLimiter,
  escapeHtml,
  sendNotification,
} from "@/lib/email-server";

// See src/lib/email-server.ts for the environment variables this needs.

// 5 enquiries per IP per 10 minutes (best effort).
const isRateLimited = createRateLimiter(5, 10 * 60 * 1000);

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

  if (isRateLimited(clientIp(request))) {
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

  const data = result.data;
  const { text, html } = buildEmail(data);
  const sent = await sendNotification({
    tag: "contact",
    replyTo: data.email,
    subject: `${SUBJECT_PREFIX.enquiry} New enquiry from ${data.name}${data.tradeName ? ` – ${data.tradeName}` : ""} (${data.inquiryType})`,
    text,
    html,
  });
  if (!sent) {
    return Response.json({ ok: false, error: GENERIC_SEND_ERROR }, { status: 502 });
  }

  return Response.json({ ok: true });
}
