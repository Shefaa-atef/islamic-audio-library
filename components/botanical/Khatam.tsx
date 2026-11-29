import React from "react";

/**
 * Eight-pointed khatam {8/2}: two squares, the second turned 45°, with a small
 * inner circle. The same construction as the star in the platform's logo.
 */
export function Khatam({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <rect x="7" y="7" width="18" height="18" />
        <rect x="7" y="7" width="18" height="18" transform="rotate(45 16 16)" />
        <circle cx="16" cy="16" r="3.2" />
      </g>
    </svg>
  );
}

/**
 * A cartouche frame: a double-ruled rectangle with concave (notched) corners,
 * the shape of a label on an old book cover. Drawn at a fixed 240×150 ratio.
 */
export function CartoucheFrame({ className }: { className?: string }) {
  const outer = notched(1, 1, 239, 149, 16);
  const inner = notched(7, 7, 233, 143, 12);
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true" focusable="false">
      <path d={outer} className="bh-cart__fill" />
      <path d={outer} fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d={inner} fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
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
 * Botanical guillemets: each chevron arm is a leaf with a midrib.
 * "open" draws « (the mark that begins an Arabic quotation, on the right);
 * "close" draws » (the end mark, on the left).
 */
export function QuoteMark({ kind, className }: { kind: "open" | "close"; className?: string }) {
  const chevron = (dx: number) => {
    const tip = { x: 6 + dx, y: 50 };
    const up = { x: 40 + dx, y: 16 };
    const down = { x: 40 + dx, y: 84 };
    return (
      <g key={dx}>
        <path d={leaf(tip, up, 11)} className="bh-qmark__leaf" />
        <path d={leaf(tip, down, 11)} className="bh-qmark__leaf" />
        <path d={`M ${tip.x} ${tip.y} L ${up.x} ${up.y} M ${tip.x} ${tip.y} L ${down.x} ${down.y}`} className="bh-qmark__rib" />
      </g>
    );
  };
  return (
    <svg
      viewBox="0 0 84 100"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={kind === "close" ? { transform: "scaleX(-1)" } : undefined}
    >
      {chevron(0)}
      {chevron(36)}
    </svg>
  );
}

function leaf(a: { x: number; y: number }, b: { x: number; y: number }, w: number) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * w;
  const ny = (dx / len) * w;
  return `M ${a.x} ${a.y} Q ${mx + nx} ${my + ny} ${b.x} ${b.y} Q ${mx - nx} ${my - ny} ${a.x} ${a.y} Z`;
}
