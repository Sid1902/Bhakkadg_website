"use client";

import { useCallback, useEffect, useState } from "react";
import { PremiereScreen } from "@/components/premiere/premiere-screen";
import { INTRO_SEEN_KEY, REVEAL_EVENT } from "@/lib/launch-reveal-shared";

declare global {
  interface Window {
    /** Set by coverScript() before first paint when this visitor should get the intro. */
    __bhkIntro?: number;
  }
}

/**
 * Launch night only (launch → +2 h): a first-time visitor gets the final 10-second countdown and POP,
 * then the curtain opens on the page they asked for. Shown once per browser.
 */
export function LaunchIntro() {
  const [start, setStart] = useState<number | null>(null);

  useEffect(() => {
    if (!window.__bhkIntro) return;
    window.__bhkIntro = undefined;
    try {
      localStorage.setItem(INTRO_SEEN_KEY, "1"); // once per browser, even if they leave mid-way
    } catch {}
    const id = setTimeout(() => setStart(Date.now()), 0);
    return () => clearTimeout(id);
  }, []);

  // Our overlay is on screen now: drop the pre-paint cover.
  useEffect(() => {
    if (start) requestAnimationFrame(() => document.documentElement.classList.remove("bhk-intro"));
  }, [start]);

  const done = useCallback(() => {
    window.dispatchEvent(new Event(REVEAL_EVENT)); // curtain + "We're live!" toast
    setTimeout(() => setStart(null), 50);
  }, []);

  if (!start) return null;
  return <PremiereScreen launchAt={start + 10_000} serverNow={start} demo={false} launchLabel="" onDone={done} />;
}
