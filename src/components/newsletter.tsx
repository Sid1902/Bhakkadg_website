"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Mail, ArrowRight, Check, AlertCircle } from "lucide-react";
import { HONEYPOT_FIELD, isValidEmail, limits } from "@/lib/contact";

export function Newsletter() {
  const pathname = usePathname();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedAt = useRef(0);

  // Record when the form appeared; the server ignores submissions that come back too fast (bots).
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading || done) return;
    setError(null);

    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const email = (values.email ?? "").trim();
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, email, page: pathname, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (res.ok && data?.ok) {
        setDone(true);
        return;
      }
      setError(data?.error ?? "Something went wrong and your sign-up wasn't sent. Please try again.");
    } catch {
      setError("Something went wrong — please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Honeypot: hidden from people and screen readers; bots that fill it are silently dropped. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${HONEYPOT_FIELD}-nl`}>Leave this field empty</label>
        <input id={`${HONEYPOT_FIELD}-nl`} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-brand-cream/50" size={16} />
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={limits.emailMax}
            disabled={done}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "newsletter-error" : undefined}
            onChange={() => error && setError(null)}
            placeholder="Enter your email"
            className={`w-full rounded-full border bg-white/10 py-3.5 pr-4 pl-11 text-sm text-brand-cream outline-none transition-colors placeholder:text-brand-cream/50 focus:border-primary/70 disabled:opacity-60 ${
              error ? "border-red-400/80" : "border-white/20"
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={done || loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[#edbd70] disabled:opacity-70"
        >
          {done ? (
            <>
              Subscribed <Check size={15} />
            </>
          ) : loading ? (
            "Subscribing..."
          ) : (
            <>
              Notify Me <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p id="newsletter-error" role="alert" className="mt-3 flex items-center justify-center gap-1.5 text-xs text-red-300">
            <AlertCircle size={14} className="shrink-0" /> {error}
          </p>
        )}
        {done && (
          <p className="mt-3 text-xs text-brand-cream/70">Thanks! You&apos;re on the list — we&apos;ll keep you posted.</p>
        )}
      </div>
    </form>
  );
}
