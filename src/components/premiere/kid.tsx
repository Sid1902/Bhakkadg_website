"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { KernelShape } from "./popcorn";

/** Real BHAKKADG'S pack cut-outs (from the pack artwork PDFs). The kid swaps between them. */
export const PACKS = [
  "/images/premiere/pack-indian-masala.webp",
  "/images/premiere/pack-classic-butter.webp",
  "/images/premiere/pack-italian-cheese.webp",
  "/images/premiere/pack-portugal-peri-peri.webp",
];

const SKIN = "#C98B5E";
const SKIN_SHADE = "#B07650";
const HAIR = "#26170F";
const SHIRT = "#E2AA4E";
const SLEEVE = "#F0BE68";
const SLEEVE_EDGE = "#B98030";
const NAVY = "#0A1B33";
const MOUTH = "#5A2318";

const CYCLE = 2.6; // seconds per handful
const TIMES = [0, 0.15, 0.3, 0.42, 0.55, 0.85, 1];
const HAND_X = [236, 234, 200, 166, 166, 234, 236];
const HAND_Y = [198, 160, 162, 184, 184, 165, 198];
const SHOULDER = { x: 96, y: 266 };

/** Arm as a curve from the shoulder to the hand; the control point makes a soft "elbow". */
function armPath(hx: number, hy: number) {
  const cx = (SHOULDER.x + hx) / 2 - 34;
  const cy = Math.max(SHOULDER.y, hy) + 16;
  return `M${SHOULDER.x} ${SHOULDER.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${hx} ${hy}`;
}
const ARM_D = HAND_X.map((x, i) => armPath(x, HAND_Y[i]));

type Mood = "munching" | "shocked" | "still";

/**
 * Original cartoon: a kid happily munching popcorn from a BHAKKADG'S pack.
 * "shocked" = wide eyes + O-mouth for the final 10 seconds. "still" = no motion (reduced motion).
 */
export function PopcornKid({ mood = "munching", className }: { mood?: Mood; className?: string }) {
  const [pack, setPack] = useState(0);
  const moving = mood === "munching";
  const shocked = mood === "shocked";

  // Swap to the next flavour every three handfuls.
  useEffect(() => {
    if (!moving) return;
    const id = setInterval(() => setPack((p) => (p + 1) % PACKS.length), CYCLE * 3 * 1000);
    return () => clearInterval(id);
  }, [moving]);

  const loop = { duration: CYCLE, times: TIMES, repeat: Infinity, ease: "easeInOut" as const };
  const restHand = shocked ? { x: 214, y: 236 } : { x: 168, y: 186 };

  return (
    <svg viewBox="0 0 320 340" className={className} role="img" aria-label="A cartoon kid munching popcorn from a BHAKKADG'S pack">
      {/* floor shadow */}
      <ellipse cx="160" cy="334" rx="120" ry="8" fill="#000" opacity="0.25" />

      {/* body / t-shirt */}
      <path d="M74 340 C74 284 100 240 160 238 C220 240 246 284 246 340 Z" fill={SHIRT} />
      <path d="M136 241 Q160 262 184 241" fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
      <circle cx="132" cy="298" r="13" fill={NAVY} />
      <text x="132" y="303.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={SHIRT} fontFamily="var(--font-heading), sans-serif">
        B
      </text>

      {/* neck */}
      <rect x="146" y="206" width="28" height="36" rx="10" fill={SKIN_SHADE} />

      {/* holding arm (behind the pack) */}
      <path d="M232 268 Q246 296 222 304" fill="none" stroke={SLEEVE_EDGE} strokeWidth="25" strokeLinecap="round" />
      <path d="M232 268 Q246 296 222 304" fill="none" stroke={SLEEVE} strokeWidth="19" strokeLinecap="round" />

      {/* the pack — all three flavours are always drawn in the same spot and cross-fade, so nothing is
          mounted/unmounted and the pack can't drift. The pivot is fixed at the gripping hand. */}
      <motion.g
        style={{ transformBox: "view-box", transformOrigin: "222px 300px" }}
        animate={shocked ? { rotate: [-6, -11, -3, -9, -6] } : { rotate: -7 }}
        transition={shocked ? { duration: 0.35, repeat: Infinity } : { duration: 0.4 }}
      >
        {PACKS.map((src, i) => {
          const active = i === pack;
          return (
            <motion.image
              key={src}
              href={src}
              x="194"
              y="168"
              width="104"
              height="163"
              preserveAspectRatio="xMidYMid meet"
              style={{ transformBox: "view-box", transformOrigin: "246px 331px" }}
              initial={false}
              animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.7 }}
              transition={active ? { type: "spring", stiffness: 380, damping: 20 } : { duration: 0.2 }}
            />
          );
        })}
      </motion.g>

      {/* kernels popping out of the pack when shocked (outside the rotating group) */}
      {shocked &&
        [0, 1, 2, 3].map((i) => (
          <motion.g
            key={i}
            initial={{ x: 240 + i * 8, y: 182, opacity: 0 }}
            animate={{ x: [240 + i * 8, 222 + i * 22], y: [182, 120 - (i % 2) * 24], opacity: [0, 1, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18, ease: "easeOut" }}
          >
            <KernelShape />
          </motion.g>
        ))}
      {/* hand gripping the pack */}
      <circle cx="220" cy="302" r="14" fill={SKIN} />

      {/* ears */}
      <circle cx="89" cy="146" r="14" fill={SKIN_SHADE} />
      <circle cx="231" cy="146" r="14" fill={SKIN_SHADE} />

      {/* head */}
      <circle cx="160" cy="140" r="72" fill={SKIN} />

      {/* hair */}
      <path
        d="M88 132 C82 72 128 50 165 54 C206 56 242 82 232 132 C224 110 206 98 186 102 C178 88 160 86 150 96 C138 88 118 94 108 108 C100 114 92 122 88 132 Z"
        fill={HAIR}
      />
      <path d="M156 58 C148 38 166 30 172 44 C178 34 192 40 184 56" fill={HAIR} />

      {/* eyebrows */}
      <motion.g animate={{ y: shocked ? -9 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}>
        <path d="M116 113 Q130 105 144 112" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
        <path d="M176 112 Q190 105 204 113" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
      </motion.g>

      {/* eyes (blink) */}
      <motion.g
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={moving ? { scaleY: [1, 1, 0.1, 1] } : { scaleY: 1 }}
        transition={moving ? { duration: 4, times: [0, 0.92, 0.96, 1], repeat: Infinity } : undefined}
      >
        {[132, 188].map((cx) => (
          <g key={cx}>
            <motion.ellipse
              cx={cx}
              cy="139"
              initial={false}
              animate={{ rx: shocked ? 17 : 13, ry: shocked ? 20 : 15 }}
              fill="#fff"
            />
            <motion.circle cx={cx + 2} cy="141" initial={false} animate={{ r: shocked ? 5.5 : 7.5 }} fill={NAVY} />
            <circle cx={cx + 4.5} cy="137" r="2.4" fill="#fff" />
          </g>
        ))}
      </motion.g>

      {/* cheeks (the left one puffs while chewing) */}
      <motion.ellipse
        cx="110"
        cy="170"
        rx="12"
        ry="8"
        fill="#E8797A"
        opacity="0.45"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={moving ? { scale: [1, 1, 1, 1.35, 1.15, 1.35, 1.15, 1, 1] } : { scale: 1 }}
        transition={moving ? { duration: CYCLE, times: [0, 0.36, 0.44, 0.52, 0.62, 0.72, 0.82, 0.92, 1], repeat: Infinity } : undefined}
      />
      <ellipse cx="210" cy="170" rx="12" ry="8" fill="#E8797A" opacity="0.45" />

      {/* nose */}
      <path d="M156 156 Q160 164 166 158" fill="none" stroke={SKIN_SHADE} strokeWidth="4" strokeLinecap="round" />

      {/* mouth */}
      {shocked ? (
        <motion.ellipse
          cx="160"
          cy="186"
          rx="10"
          fill={MOUTH}
          initial={{ ry: 4 }}
          animate={{ ry: [12, 14, 12] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      ) : moving ? (
        <motion.ellipse
          cx="160"
          cy="185"
          rx="12"
          fill={MOUTH}
          initial={{ ry: 3 }}
          animate={{ ry: [3, 3, 9, 2, 5.5, 2, 5.5, 2, 3] }}
          transition={{ duration: CYCLE, times: [0, 0.36, 0.44, 0.52, 0.62, 0.72, 0.82, 0.92, 1], repeat: Infinity }}
        />
      ) : (
        <path d="M144 180 Q160 198 176 180" fill={MOUTH} />
      )}

      {/* eating arm + hand (in front of everything) */}
      {moving ? (
        <>
          <motion.path initial={{ d: ARM_D[0] }} fill="none" stroke={SLEEVE_EDGE} strokeWidth="25" strokeLinecap="round" animate={{ d: ARM_D }} transition={loop} />
          <motion.path initial={{ d: ARM_D[0] }} fill="none" stroke={SLEEVE} strokeWidth="19" strokeLinecap="round" animate={{ d: ARM_D }} transition={loop} />
          <motion.g initial={{ x: HAND_X[0], y: HAND_Y[0] }} animate={{ x: HAND_X, y: HAND_Y }} transition={loop}>
            <motion.g animate={{ opacity: [0, 1, 1, 1, 0, 0, 0] }} transition={loop}>
              <g transform="translate(-4 -14)">
                <KernelShape />
              </g>
            </motion.g>
            <circle r="14" fill={SKIN} />
          </motion.g>
        </>
      ) : (
        <>
          <path d={armPath(restHand.x, restHand.y)} fill="none" stroke={SLEEVE_EDGE} strokeWidth="25" strokeLinecap="round" />
          <path d={armPath(restHand.x, restHand.y)} fill="none" stroke={SLEEVE} strokeWidth="19" strokeLinecap="round" />
          <g transform={`translate(${restHand.x} ${restHand.y})`}>
            {!shocked && (
              <g transform="translate(-4 -14)">
                <KernelShape />
              </g>
            )}
            <circle r="14" fill={SKIN} />
          </g>
        </>
      )}
    </svg>
  );
}
