"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, ChevronDown, AlertCircle } from "lucide-react";
import { HONEYPOT_FIELD, inquiryTypes, limits, validateContact } from "@/lib/contact";
import { site } from "@/lib/site";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const startedAt = useRef(0);

  // Record when the form appeared; the server rejects submissions that come back too fast (bots).
  useEffect(() => {
    if (!submitted) startedAt.current = Date.now();
  }, [submitted]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const check = validateContact(values);
    if (!check.ok) {
      setFieldErrors(check.errors);
      setError("Please fix the highlighted fields.");
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; error?: string; fieldErrors?: Record<string, string> }
        | null;

      if (res.ok && data?.ok) {
        form.reset();
        setSubmitted(true);
        return;
      }
      setFieldErrors(data?.fieldErrors ?? {});
      setError(data?.error ?? "Something went wrong and your message wasn't sent. Please try again.");
    } catch {
      setError("Something went wrong — please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center rounded-3xl border border-primary/30 bg-primary/5 px-8 py-16 text-center"
      >
        <CheckCircle2 className="text-primary" size={38} />
        <h3 className="mt-5 font-heading text-xl font-bold">Thanks for reaching out!</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We&apos;ve received your message and will get back to you shortly.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-6 text-sm font-semibold text-primary underline underline-offset-4"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <p className="text-xs text-muted-foreground">
        Fields marked with <span className="text-red-600">*</span> are required.
      </p>

      {/* Honeypot: hidden from people and screen readers; bots that fill it are silently dropped. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
        <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full Name" name="name" required placeholder="Your name" maxLength={limits.nameMax} autoComplete="name" error={fieldErrors.name} />
        <Field label="Email" name="email" type="email" required placeholder="you@example.com" maxLength={limits.emailMax} autoComplete="email" error={fieldErrors.email} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Trade Name" name="tradeName" placeholder="Your shop / business name" maxLength={limits.tradeNameMax} autoComplete="organization" error={fieldErrors.tradeName} />
        <Field label="Phone" name="phone" type="tel" required placeholder="+91 00000 00000" maxLength={limits.phoneMax} autoComplete="tel" error={fieldErrors.phone} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inquiryType" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            I&apos;m reaching out as a <RequiredMark />
          </label>
          <div className="relative">
            <select
              id="inquiryType"
              name="inquiryType"
              className="w-full appearance-none rounded-xl border border-border bg-background/60 px-4 py-3 pr-10 text-sm outline-none transition-colors focus:border-primary/60 min-h-11"
              defaultValue={inquiryTypes[0]}
            >
              {inquiryTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Message <RequiredMark />
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          maxLength={limits.messageMax}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldErrors.message ? "message-error" : undefined}
          placeholder="Tell us a little about what you're looking for..."
          className={`w-full resize-none rounded-xl border bg-background/60 px-4 py-3 text-sm outline-none transition-colors focus:border-primary/60 ${
            fieldErrors.message ? "border-red-500/70" : "border-border"
          }`}
        />
        {fieldErrors.message && <FieldError id="message-error" message={fieldErrors.message} />}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
            <p>
              {error}{" "}
              {!Object.keys(fieldErrors).length && (
                <>
                  You can also reach us at{" "}
                  <a href={`mailto:${site.email}`} className="font-semibold underline underline-offset-2">
                    {site.email}
                  </a>
                  .
                </>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[#edbd70] disabled:opacity-60"
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Sending...
            </motion.span>
          ) : (
            <motion.span key="idle" className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Send Message <Send size={15} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </form>
  );
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-red-600">
      *
    </span>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="mt-1.5 text-xs text-red-600">
      {message}
    </p>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  maxLength,
  autoComplete,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  autoComplete?: string;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label} {required ? <RequiredMark /> : <span className="font-normal normal-case tracking-normal">(optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full min-h-11 rounded-xl border bg-background/60 px-4 py-3 text-sm outline-none transition-colors focus:border-primary/60 ${
          error ? "border-red-500/70" : "border-border"
        }`}
      />
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}
