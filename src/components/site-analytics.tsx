"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";

declare global {
  interface Window {
    /** Set before first paint when the page was opened by the premiere countdown ("1" real launch, "demo" test run). */
    __bhkReveal?: string;
  }
}

/**
 * Vercel Web Analytics, with the launch moments labelled as their own "pages":
 *   /premiere            someone viewed the countdown (whatever address they opened)
 *   /launch-reveal       someone was on the countdown at zero and saw the reveal
 *   /premiere-demo, /launch-reveal-demo   the same for ?demo test runs
 */
const beforeSend: BeforeSend = (event) => {
  if (typeof window === "undefined") return event;
  const url = new URL(event.url);

  const reveal = window.__bhkReveal;
  if (reveal) {
    window.__bhkReveal = undefined; // only the first page view after the reveal
    url.pathname = reveal === "demo" ? "/launch-reveal-demo" : "/launch-reveal";
    url.search = "";
    return { ...event, url: url.toString() };
  }

  if (document.querySelector('[data-premiere]:not([data-premiere="intro"])')) {
    url.pathname = url.searchParams.has("demo") ? "/premiere-demo" : "/premiere";
    url.search = "";
    return { ...event, url: url.toString() };
  }

  return event;
};

export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
