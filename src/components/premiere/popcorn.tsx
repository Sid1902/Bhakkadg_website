/** A single cartoon popcorn kernel, drawn around (0,0). Usable inside an <svg> or standalone. */
export function KernelShape({ fill = "#FFF8E7" }: { fill?: string }) {
  return (
    <g>
      <circle cx="0" cy="0" r="6" fill={fill} />
      <circle cx="6" cy="-3" r="5" fill={fill} />
      <circle cx="-5.5" cy="-3.5" r="5" fill={fill} />
      <circle cx="1" cy="-8" r="5.2" fill={fill} />
      <circle cx="5" cy="3.5" r="4" fill={fill} />
      <circle cx="-4" cy="3.5" r="4" fill={fill} />
      <circle cx="0.5" cy="-1.5" r="2.6" fill="#E2AA4E" opacity="0.85" />
      <circle cx="-2" cy="-9" r="1.6" fill="#fff" opacity="0.9" />
    </g>
  );
}

export function Kernel({ size = 24, className, style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="-12 -14 24 24" className={className} style={style} aria-hidden="true">
      <KernelShape />
    </svg>
  );
}

/** Small deterministic PRNG so server and browser render identical "random" layouts. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
