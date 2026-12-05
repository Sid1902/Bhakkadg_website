// Shared between the contact form (browser) and the /api/contact route (server).

export const inquiryTypes = [
  "General Enquiry",
  "Retailer",
  "Stockist",
  "Distributor",
  "Bulk Order",
  "Other",
] as const;

export type InquiryType = (typeof inquiryTypes)[number];

/** Name of the hidden honeypot input. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = "company_website";

/** Submissions faster than this after the form appeared are treated as bots. */
export const MIN_FILL_TIME_MS = 3000;

export const limits = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  tradeNameMax: 120,
  phoneMax: 20,
  messageMin: 10,
  messageMax: 5000,
} as const;

export type ContactPayload = {
  name: string;
  email: string;
  phone: string;
  tradeName: string;
  inquiryType: InquiryType;
  message: string;
};

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const PHONE_RE = /^[+()\-.\s\d]*$/;
const LINE_BREAK_RE = /[\r\n]/;

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= limits.emailMax && EMAIL_RE.test(email);
}

/**
 * Validates raw input. Returns either the cleaned payload or a map of
 * field name -> human-readable error message.
 */
export function validateContact(
  raw: Record<string, unknown>,
): { ok: true; data: ContactPayload } | { ok: false; errors: Record<string, string> } {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = str(raw.name);
  const email = str(raw.email);
  const phone = str(raw.phone);
  const tradeName = str(raw.tradeName);
  const inquiryType = str(raw.inquiryType);
  const message = str(raw.message);
  const errors: Record<string, string> = {};

  if (name.length < limits.nameMin) errors.name = "Please enter your name.";
  else if (name.length > limits.nameMax) errors.name = `Name must be under ${limits.nameMax} characters.`;
  else if (LINE_BREAK_RE.test(name)) errors.name = "Name can't contain line breaks.";

  if (!email) errors.email = "Please enter your email.";
  else if (email.length > limits.emailMax || !EMAIL_RE.test(email))
    errors.email = "Please enter a valid email address.";

  if (!phone) errors.phone = "Please enter your phone number.";
  else {
    const digits = phone.replace(/\D/g, "");
    if (phone.length > limits.phoneMax || !PHONE_RE.test(phone) || digits.length < 7)
      errors.phone = "Please enter a valid phone number.";
  }

  if (tradeName.length > limits.tradeNameMax)
    errors.tradeName = `Trade name must be under ${limits.tradeNameMax} characters.`;
  else if (LINE_BREAK_RE.test(tradeName)) errors.tradeName = "Trade name can't contain line breaks.";

  if (!(inquiryTypes as readonly string[]).includes(inquiryType))
    errors.inquiryType = "Please choose an option.";

  if (message.length < limits.messageMin)
    errors.message = `Please write at least ${limits.messageMin} characters.`;
  else if (message.length > limits.messageMax)
    errors.message = `Message must be under ${limits.messageMax} characters.`;
  else if ((message.match(/https?:\/\//gi) ?? []).length > 3)
    errors.message = "Please include no more than 3 links.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name, email, phone, tradeName, inquiryType: inquiryType as InquiryType, message } };
}
