"use client";

import { useId, useState } from "react";

type Size = { label: string; price: number };

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 });

/**
 * Two sections: "Size" (selectable pills) and "MRP" (price of the selected size).
 * Works with one size today; add more sizes in src/lib/flavours.ts and they appear automatically.
 */
export function SizeMrpPicker({ sizes }: { sizes: Size[] }) {
  const [selected, setSelected] = useState(0);
  const groupId = useId();
  const current = sizes[Math.min(selected, sizes.length - 1)];
  if (!current) return null;

  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-10">
      {/* ---------- SIZE ---------- */}
      <div>
        <h2
          id={`${groupId}-size`}
          className="font-heading text-sm font-semibold uppercase tracking-[0.2em] text-brand-navy"
        >
          Size
        </h2>
        <div role="radiogroup" aria-labelledby={`${groupId}-size`} className="mt-3 flex flex-wrap gap-2.5">
          {sizes.map((s, i) => {
            const active = i === selected;
            return (
              <button
                key={s.label}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(i)}
                className={`min-h-11 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-brand-navy/80 hover:border-primary/50"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------- MRP ---------- */}
      <div>
        <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.2em] text-brand-navy">MRP</h2>
        <p className="mt-3 font-heading text-3xl font-bold text-brand-navy" aria-live="polite">
          {inr.format(current.price)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          for {current.label} · Inclusive of all taxes
        </p>
      </div>
    </div>
  );
}
