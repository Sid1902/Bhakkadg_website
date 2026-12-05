"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const REVEAL_FLAG = "bhk_reveal";

/**
 * Runs right after the premiere countdown hands over to the site: curtains open and a
 * "We're live!" toast appears. Does nothing on normal visits.
 *
 * REVEAL_COVER_SCRIPT runs before the page paints, so the site doesn't flash before the curtain.
 */
export const REVEAL_COVER_SCRIPT = `try{var v=sessionStorage.getItem("${REVEAL_FLAG}");if(v){document.documentElement.classList.add("bhk-reveal");window.__bhkReveal=v}}catch(e){}`;

export function LaunchReveal() {
  const [curtain, setCurtain] = useState(false);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    let flagged = false;
    try {
      flagged = !!sessionStorage.getItem(REVEAL_FLAG);
      sessionStorage.removeItem(REVEAL_FLAG);
    } catch {}
    if (!flagged) return;
    const t0 = setTimeout(() => {
      setCurtain(true);
      setToast(true);
    }, 0);
    const t1 = setTimeout(() => setCurtain(false), 1700);
    const t2 = setTimeout(() => setToast(false), 5200);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Once our curtain is on screen, drop the pre-paint cover.
  useEffect(() => {
    if (curtain) requestAnimationFrame(() => document.documentElement.classList.remove("bhk-reveal"));
  }, [curtain]);

  return (
    <>
      <AnimatePresence>
        {curtain && (
          <motion.div key="curtain" className="pointer-events-none fixed inset-0 z-[300]" aria-hidden="true" exit={{ opacity: 1 }} transition={{ duration: 1.2 }}>
            {(["left", "right"] as const).map((side) => (
              <motion.div
                key={side}
                className={`absolute inset-y-0 w-1/2 bg-brand-navy-deep ${side === "left" ? "left-0 border-r-4" : "right-0 border-l-4"} border-primary`}
                initial={{ x: 0 }}
                animate={{ x: side === "left" ? "-102%" : "102%" }}
                transition={{ duration: 1.1, delay: 0.35, ease: [0.7, 0, 0.2, 1] }}
              />
            ))}
            <motion.p
              className="absolute inset-0 flex items-center justify-center font-heading text-3xl font-extrabold text-brand-cream sm:text-5xl"
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 0, scale: 1.15 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              BHAKKADG<span className="text-primary">&apos;</span>S
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            className="fixed bottom-6 left-1/2 z-[310] -translate-x-1/2 rounded-full bg-brand-navy px-5 py-3 text-sm font-semibold whitespace-nowrap text-brand-cream shadow-2xl ring-2 ring-primary"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 24, delay: 1 }}
          >
            🍿 We&apos;re live! Welcome to BHAKKADG&apos;S
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
