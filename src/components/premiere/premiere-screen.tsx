"use client";

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Newsletter } from "@/components/newsletter";
import { PopcornKid } from "./kid";
import { Kernel, seeded } from "./popcorn";

export const REVEAL_FLAG = "bhk_reveal";
const FINAL_SECONDS = 10;
const BURST_MS = 1900;
const FLAVOURS = ["Thai Chilli", "Classic Butter", "Portugal Peri-Peri", "Italian Cheese", "Indian Masala"];

type Props = {
  launchAt: number;
  serverNow: number;
  demo: boolean;
  launchLabel: string;
  /** Intro mode (after launch): called when the POP finishes instead of reloading the page. */
  onDone?: () => void;
};

/**
 * The launch "premiere": waiting room with a flip countdown → giant final-10 countdown → popcorn burst → site.
 */
export function PremiereScreen({ launchAt, serverNow, demo, launchLabel, onDone }: Props) {
  const reduce = useReducedMotion() ?? false;
  const [now, setNow] = useState(serverNow);
  const offset = useRef(0);

  useEffect(() => {
    // Trust the device clock unless it's clearly wrong (then follow the server's clock).
    const skew = serverNow - Date.now();
    offset.current = Math.abs(skew) > 30_000 ? skew : 0;
    const tick = () => setNow(Date.now() + offset.current);
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [serverNow]);

  // Lock the page behind the premiere.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  const remainingMs = Math.max(0, launchAt - now);
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const phase = secondsLeft > FINAL_SECONDS ? "waiting" : secondsLeft > 0 ? "final" : "burst";

  // At zero: let the burst play, then open the real site.
  useEffect(() => {
    if (phase !== "burst") return;
    const id = setTimeout(() => {
      if (onDone) return onDone();
      try {
        sessionStorage.setItem(REVEAL_FLAG, demo ? "demo" : "1");
      } catch {}
      if (demo) window.location.replace("/");
      else window.location.reload();
    }, reduce ? 600 : BURST_MS);
    return () => clearTimeout(id);
  }, [phase, demo, reduce, onDone]);

  return (
    <div
      data-premiere={onDone ? "intro" : ""}
      className="fixed inset-0 z-[200] overflow-x-hidden overflow-y-auto overscroll-contain bg-brand-navy-deep text-brand-cream"
    >
      <AnimatePresence mode="wait">
        {phase === "waiting" && (
          <motion.div key="waiting" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.45 }}>
            <WaitingRoom remainingMs={remainingMs} demo={demo} launchLabel={launchLabel} reduce={reduce} />
          </motion.div>
        )}
        {phase === "final" && (
          <motion.div key="final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <FinalCountdown secondsLeft={secondsLeft} reduce={reduce} />
          </motion.div>
        )}
        {phase === "burst" && (
          <motion.div key="burst" initial={{ opacity: 1 }}>
            <Burst reduce={reduce} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ waiting room */

function WaitingRoom({
  remainingMs,
  demo,
  launchLabel,
  reduce,
}: {
  remainingMs: number;
  demo: boolean;
  launchLabel: string;
  reduce: boolean;
}) {
  const total = Math.ceil(remainingMs / 1000);
  const days = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const units: [string, number][] =
    days > 0
      ? [["Days", days], ["Hours", h], ["Minutes", m], ["Seconds", s]]
      : h > 0
        ? [["Hours", h], ["Minutes", m], ["Seconds", s]]
        : [["Minutes", m], ["Seconds", s]];
  const compact = units.length > 2; // smaller digits so 3–4 units fit on a phone
  const timeText = `${days > 0 ? `${days} days ` : ""}${days > 0 || h > 0 ? `${h} hours ` : ""}${m} minutes ${s} seconds`;

  return (
    <div className="relative flex min-h-dvh flex-col">
      <CinemaBackdrop reduce={reduce} />

      {/* top bar */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-7">
        <span className="font-heading text-lg font-extrabold tracking-tight text-brand-cream sm:text-xl">
          BHAKKADG<span className="text-primary">&apos;</span>S
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.25em] uppercase">
          <span className="relative flex h-2.5 w-2.5">
            {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-70" />}
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          Premiere{demo && <span className="ml-1 rounded bg-primary px-1.5 py-0.5 text-[9px] tracking-widest text-brand-navy">Demo</span>}
        </span>
      </header>

      {/* main */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-4 px-5 py-4 sm:gap-6 sm:px-10 sm:py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
        {/* kid on the big screen */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-[200px] sm:max-w-[340px] md:order-2 md:max-w-[460px]"
        >
          <div className="absolute inset-x-[8%] top-[6%] bottom-[10%] rounded-full bg-primary/25 blur-3xl" />
          <PopcornKid mood={reduce ? "still" : "munching"} className="relative w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]" />
        </motion.div>

        {/* countdown + notify */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="text-center md:order-1 md:text-left"
        >
          <p className="text-xs font-semibold tracking-[0.35em] text-primary uppercase">Premiere starts in</p>

          <div className={`mt-4 flex items-start justify-center md:justify-start ${compact ? "gap-1.5 sm:gap-3" : "gap-2.5 sm:gap-4"}`} role="timer" aria-label={timeText}>
            {units.map(([label, value], i) => (
              <div key={label} className={`flex items-start ${compact ? "gap-1.5 sm:gap-3" : "gap-2.5 sm:gap-4"}`}>
                {i > 0 && (
                  <span className={`mt-[0.3em] font-heading font-bold text-primary/70 ${compact ? "text-2xl md:text-2xl lg:text-3xl xl:text-4xl sm:text-4xl" : "text-4xl sm:text-6xl"}`}>:</span>
                )}
                <div className="flex flex-col items-center">
                  <div className="flex gap-1.5 sm:gap-2">
                    {String(value).padStart(2, "0").split("").map((d, j) => (
                      <FlipDigit key={j} digit={d} reduce={reduce} compact={compact} />
                    ))}
                  </div>
                  <span className="mt-2 text-[10px] font-semibold tracking-[0.3em] text-brand-cream/55 uppercase">{label}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 font-heading text-2xl font-bold text-balance sm:mt-6 sm:text-3xl">
            Something poppin&apos; is about to drop.
          </p>
          <p className="mt-2 text-sm text-brand-cream/70">
            {demo ? "Demo run · the site opens when the timer hits zero." : <>Premieres {launchLabel} IST · grab your popcorn and stay on this page.</>}
          </p>

          <div className="mx-auto mt-7 max-w-md rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left backdrop-blur-sm sm:p-5 md:mx-0">
            <p className="mb-3 text-sm font-semibold text-brand-cream">🔔 Get notified the moment we&apos;re live</p>
            <Newsletter />
          </div>
        </motion.div>
      </div>

      {/* flavour ticker */}
      <div className="relative z-10 overflow-hidden border-t border-white/10 bg-black/20 py-3" aria-hidden="true">
        <div className={`flex w-max ${reduce ? "" : "animate-marquee"}`}>
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0">
              {[...FLAVOURS, ...FLAVOURS].map((f, i) => (
                <span key={i} className="flex items-center gap-4 px-4 font-heading text-xs font-bold tracking-[0.3em] text-brand-cream/60 uppercase">
                  {f} <Kernel size={14} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Compact sizes: phone → tablet (full width) → md two-column (narrow) → lg → xl.
const DIGIT_SIZE = {
  normal: "h-[4.2rem] w-[3rem] text-4xl sm:h-[6rem] sm:w-[4.3rem] sm:text-6xl",
  compact:
    "h-[2.7rem] w-[1.8rem] text-2xl rounded-lg sm:h-[4.5rem] sm:w-[3.2rem] sm:text-4xl md:h-[2.7rem] md:w-[1.8rem] md:text-2xl lg:h-[3.8rem] lg:w-[2.6rem] lg:text-3xl xl:h-[4.2rem] xl:w-[3rem] xl:text-4xl",
};

function FlipDigit({ digit, reduce, compact = false }: { digit: string; reduce: boolean; compact?: boolean }) {
  return (
    <span className={`relative inline-flex overflow-hidden rounded-xl bg-gradient-to-b from-[#16294a] to-[#0b1a33] font-heading shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_24px_rgba(0,0,0,0.35)] [perspective:400px] ${DIGIT_SIZE[compact ? "compact" : "normal"]}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={digit}
          initial={reduce ? { opacity: 0 } : { rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { rotateX: 90, opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : 0.35, ease: "easeOut" }}
          style={{ transformOrigin: "50% 50%" }}
          className="absolute inset-0 flex items-center justify-center font-extrabold text-primary tabular-nums"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/40" />
    </span>
  );
}

function CinemaBackdrop({ reduce }: { reduce: boolean }) {
  const kernels = useMemo(() => {
    const r = seeded(7);
    return Array.from({ length: 16 }, () => ({
      left: r() * 100,
      size: 14 + r() * 18,
      dur: 11 + r() * 10,
      delay: -r() * 20,
      opacity: 0.25 + r() * 0.35,
    }));
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(226,170,78,0.28),transparent_55%),radial-gradient(ellipse_at_50%_120%,rgba(226,170,78,0.12),transparent_60%)]" />
      {/* spotlights */}
      <div className={`absolute -top-1/4 left-[12%] h-[130%] w-[28vw] min-w-40 origin-top bg-gradient-to-b from-primary/20 via-primary/5 to-transparent blur-2xl ${reduce ? "-rotate-12" : "premiere-sway"}`} />
      <div className={`absolute -top-1/4 right-[12%] h-[130%] w-[28vw] min-w-40 origin-top bg-gradient-to-b from-primary/20 via-primary/5 to-transparent blur-2xl ${reduce ? "rotate-12" : "premiere-sway-rev"}`} />
      {/* drifting popcorn */}
      {!reduce &&
        kernels.map((k, i) => (
          <Kernel
            key={i}
            size={k.size}
            className="premiere-fall absolute -top-10"
            style={{ left: `${k.left}%`, opacity: k.opacity, animationDuration: `${k.dur}s`, animationDelay: `${k.delay}s` }}
          />
        ))}
      <div className="noise-overlay absolute inset-0" />
    </div>
  );
}

/* ------------------------------------------------------------------ final 10 seconds */

function FinalCountdown({ secondsLeft, reduce }: { secondsLeft: number; reduce: boolean }) {
  const shake = useAnimationControls();
  const intensity = (FINAL_SECONDS + 1 - secondsLeft) * 1.4; // shakes harder as it gets closer

  useEffect(() => {
    if (reduce) return;
    shake.start({
      x: [0, -intensity, intensity, -intensity / 2, intensity / 2, 0],
      y: [0, intensity / 2, -intensity / 2, 0],
      transition: { duration: 0.35 },
    });
  }, [secondsLeft, intensity, reduce, shake]);

  const sparks = useMemo(() => {
    const r = seeded(secondsLeft * 13 + 1);
    return Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + r() * 0.5;
      const d = 140 + r() * 120;
      return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: r() * 360, size: 22 + r() * 18 };
    });
  }, [secondsLeft]);

  return (
    <motion.div
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden"
      initial={{ backgroundColor: "#021438" }}
      animate={{ backgroundColor: "#E2AA4E" }}
      transition={{ duration: 1.2, ease: "easeInOut" }}
    >
      {/* rotating sunburst */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 h-[220vmax] w-[220vmax] -translate-x-1/2 -translate-y-1/2 opacity-25 ${reduce ? "" : "premiere-spin"}`}
        style={{ background: "repeating-conic-gradient(#FBF6EC 0deg 9deg, transparent 9deg 18deg)" }}
      />

      <motion.div animate={shake} className="relative z-10 flex flex-col items-center px-4 text-center text-brand-navy">
        <p className="font-heading text-sm font-extrabold tracking-[0.35em] uppercase sm:text-base">
          {secondsLeft > 3 ? "Get ready…" : "Here it comes!"}
        </p>

        <div className="relative my-2 flex h-[min(52vw,22rem)] w-[min(80vw,30rem)] items-center justify-center" role="timer" aria-live="assertive">
          {!reduce && (
            <AnimatePresence>
              {sparks.map((p, i) => (
                <motion.span
                  key={`${secondsLeft}-${i}`}
                  className="absolute"
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                  animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: p.rot }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                >
                  <Kernel size={p.size} />
                </motion.span>
              ))}
            </AnimatePresence>
          )}
          <AnimatePresence mode="popLayout">
            <motion.span
              key={secondsLeft}
              initial={reduce ? { opacity: 0 } : { scale: 0.15, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={reduce ? { opacity: 0 } : { scale: 1.9, opacity: 0, filter: "blur(10px)" }}
              transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 420, damping: 14 }}
              className="absolute font-heading text-[min(52vw,22rem)] leading-none font-extrabold tabular-nums [text-shadow:0_8px_0_rgba(10,27,51,0.18)]"
            >
              {secondsLeft}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="w-40 sm:w-52">
          <PopcornKid mood={reduce ? "still" : "shocked"} className="w-full" />
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ burst at zero */

function Burst({ reduce }: { reduce: boolean }) {
  const pieces = useMemo(() => {
    const r = seeded(2026);
    return Array.from({ length: 90 }, () => {
      const a = r() * Math.PI * 2;
      const d = 30 + r() * 80; // vmax
      return {
        x: `${Math.cos(a) * d}vmax`,
        y: `${Math.sin(a) * d}vmax`,
        rot: (r() - 0.5) * 900,
        size: 24 + r() * 56,
        delay: r() * 0.25,
      };
    });
  }, []);

  if (reduce) {
    return <div className="flex min-h-dvh items-center justify-center bg-primary font-heading text-6xl font-extrabold text-brand-navy">We&apos;re live!</div>;
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-primary">
      {/* white flash */}
      <motion.div className="absolute inset-0 bg-white" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-1/2 left-1/2"
          initial={{ x: 0, y: 0, scale: 0.2, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: 1, rotate: p.rot }}
          transition={{ duration: 1.3, delay: p.delay, ease: [0.12, 0.8, 0.3, 1] }}
        >
          <Kernel size={p.size} />
        </motion.span>
      ))}
      <motion.p
        className="relative font-heading text-[min(30vw,14rem)] leading-none font-extrabold text-brand-navy"
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: [0, 1.25, 1], rotate: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        POP!
      </motion.p>
      {/* navy iris closes over everything, the site then opens from the same colour */}
      <motion.div
        className="absolute inset-0 bg-brand-navy-deep"
        initial={{ clipPath: "circle(0% at 50% 50%)" }}
        animate={{ clipPath: "circle(150% at 50% 50%)" }}
        transition={{ duration: 0.6, delay: 1.15, ease: "easeIn" }}
      />
    </div>
  );
}
