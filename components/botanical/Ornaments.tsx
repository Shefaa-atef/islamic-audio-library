"use client";

import React, { useEffect, useRef, useState } from "react";

/* ==========================================================================
   Ornaments for the botanical homepage.
   ========================================================================== */

/**
 * A cartouche: a double-ruled frame with concave (notched) corners, the shape
 * of a label on an old book cover. It measures itself and draws at its real
 * size, so the corners stay round and the hairlines stay crisp at any width.
 */
export function Cartouche({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      // the frame spans the whole box, padding included
      const r = el.getBoundingClientRect();
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={{ position: "relative" }}>
      {size && size.w > 0 && (
        <svg
          className="bh-cart__svg"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          aria-hidden="true"
          focusable="false"
        >
          <path d={notched(0.5, 0.5, size.w - 0.5, size.h - 0.5, 18)} className="bh-cart__outer" />
          <path d={notched(6.5, 6.5, size.w - 6.5, size.h - 6.5, 13)} className="bh-cart__inner" />
        </svg>
      )}
      {children}
    </div>
  );
}

function notched(x0: number, y0: number, x1: number, y1: number, r: number) {
  // concave quarter-circle corners, each centred on the rectangle's corner
  return [
    `M ${x0 + r} ${y0}`,
    `H ${x1 - r}`,
    `A ${r} ${r} 0 0 0 ${x1} ${y0 + r}`,
    `V ${y1 - r}`,
    `A ${r} ${r} 0 0 0 ${x1 - r} ${y1}`,
    `H ${x0 + r}`,
    `A ${r} ${r} 0 0 0 ${x0} ${y1 - r}`,
    `V ${y0 + r}`,
    `A ${r} ${r} 0 0 0 ${x0 + r} ${y0}`,
    "Z",
  ].join(" ");
}

/**
 * Fine quotation marks: hairline guillemets whose arms end in small curls,
 * like a copperplate flourish. "open" draws « (start of an Arabic quotation),
 * "close" draws ».
 */
export function QuoteMark({ kind, className }: { kind: "open" | "close"; className?: string }) {
  const arm = (dx: number) => (
    <g key={dx} transform={`translate(${dx} 0)`}>
      <path d="M 3 24 C 9 19, 15 13, 21 8 C 24 5.5, 27 6.5, 26.5 9.5 C 26 12, 23 12.5, 22 10.5" />
      <path d="M 3 24 C 9 29, 15 35, 21 40 C 24 42.5, 27 41.5, 26.5 38.5 C 26 36, 23 35.5, 22 37.5" />
      <circle cx="3" cy="24" r="1.4" className="bh-qmark__dot" />
    </g>
  );
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={kind === "close" ? { transform: "scaleX(-1)" } : undefined}
    >
      <g className="bh-qmark__line">
        {arm(0)}
        {arm(15)}
      </g>
    </svg>
  );
}

/**
 * Progress as a growing vine. Leaves along the stem fill in as lessons are
 * completed, starting from the right (where Arabic reading begins); the wild
 * rose at the tip blooms when the whole series is done.
 */
export function ProgressVine({ completed, total }: { completed: number; total: number }) {
  const safeTotal = Math.max(0, total);
  const done = Math.min(safeTotal, Math.max(0, completed));
  const pct = safeTotal > 0 ? Math.round((done / safeTotal) * 100) : 0;
  const label = `أتممت ${done.toLocaleString("ar-EG")} من ${safeTotal.toLocaleString("ar-EG")} ${
    safeTotal === 1 ? "درس" : "درساً"
  }`;

  return (
    <div
      className="bh-vine"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={`${label} (${pct.toLocaleString("ar-EG")}٪)`}
    >
      <VineSvg className="bh-vine__svg bh-vine__svg--wide" width={1000} leaves={18} pct={pct} done={done} />
      <VineSvg className="bh-vine__svg bh-vine__svg--narrow" width={420} leaves={8} pct={pct} done={done} />
      <div className="bh-vine__caption">
        <span className="bh-vine__count">{label}</span>
        <span className="bh-vine__note">{vineMessage(pct)}</span>
      </div>
    </div>
  );
}

function vineMessage(pct: number) {
  if (pct >= 100) return "اكتملت السلسلة، تقبّل الله منك";
  if (pct >= 50) return "تجاوزت النصف، بارك الله في همّتك";
  if (pct > 0) return "بداية طيبة، واصل الاستماع";
  return "كل درس تتمّه يُنبت ورقة على الغصن";
}

function VineSvg({
  className,
  width: W,
  leaves: N,
  pct,
  done,
}: {
  className: string;
  width: number;
  leaves: number;
  pct: number;
  done: number;
}) {
  const H = 76;
  const mid = 40;
  const x0 = W - 14; // stem starts on the right
  const x1 = 46; // and grows to the left, ending at the rose
  const y = (x: number) => mid + 7 * Math.sin(((x0 - x) / (x0 - x1)) * Math.PI * 3);

  let stem = `M ${x0} ${y(x0).toFixed(1)}`;
  for (let x = x0 - 10; x >= x1; x -= 10) stem += ` L ${x} ${y(x).toFixed(1)}`;

  const filled = pct >= 100 ? N : done > 0 ? Math.max(1, Math.floor((pct / 100) * N)) : 0;
  const step = (x0 - x1 - 30) / N;

  const leafPaths = Array.from({ length: N }, (_, i) => {
    const bx = x0 - 18 - i * step;
    const by = y(bx);
    const up = i % 2 === 0;
    const tx = bx - 26;
    const ty = by + (up ? -21 : 21);
    const mx = (bx + tx) / 2;
    const my = (by + ty) / 2;
    const dx = tx - bx;
    const dy = ty - by;
    const len = Math.hypot(dx, dy);
    const nx = (-dy / len) * 7;
    const ny = (dx / len) * 7;
    const d = `M ${bx.toFixed(1)} ${by.toFixed(1)} Q ${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q ${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)} Z`;
    const rib = `M ${bx.toFixed(1)} ${by.toFixed(1)} L ${(tx + (bx - tx) * 0.18).toFixed(1)} ${(ty + (by - ty) * 0.18).toFixed(1)}`;
    return { d, rib, on: i < filled };
  });

  const bloomed = pct >= 100;
  const fx = x1 - 18;
  const fy = y(x1);
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const cx = fx + Math.cos(a) * 9;
    const cy = fy + Math.sin(a) * 9;
    return <circle key={i} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r={8.5} />;
  });

  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <path d={`${stem} L ${fx + 10} ${fy.toFixed(1)}`} className="bh-vine__stem" />
      {leafPaths.map((l, i) => (
        <g key={i} className={l.on ? "bh-vine__leaf is-on" : "bh-vine__leaf"}>
          <path d={l.d} />
          <path d={l.rib} className="bh-vine__rib" />
        </g>
      ))}
      <g className={bloomed ? "bh-vine__rose is-on" : "bh-vine__rose"}>
        {petals}
        <circle cx={fx.toFixed(1)} cy={fy.toFixed(1)} r={4.5} className="bh-vine__heart" />
      </g>
    </svg>
  );
}
