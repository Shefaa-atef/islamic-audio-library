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

export interface JourneySegment {
  id: string;
  title: string;
  done: number;
  total: number;
}

/**
 * Progress as a map of the series itself: one slim column per part (for
 * "في رحاب القرآن", one per surah, in mushaf order), each filled by the share
 * of its lessons the listener has completed. It answers "where am I in this
 * journey?", not only "how much?". When a lesson was left halfway, the
 * summary offers to continue it from the saved point.
 */
export function SeriesJourney({
  segments,
  completed,
  total,
  resume,
}: {
  segments: JourneySegment[];
  completed: number;
  total: number;
  resume?: { title: string; pct: number; onPlay: () => void } | null;
}) {
  const ar = (n: number) => n.toLocaleString("ar-EG");
  const safeTotal = Math.max(0, total);
  const done = Math.min(safeTotal, Math.max(0, completed));
  const pct = safeTotal > 0 ? Math.round((done / safeTotal) * 100) : 0;
  const partsDone = segments.filter((s) => s.total > 0 && s.done >= s.total).length;
  const lessonsLabel = safeTotal === 1 ? "درس" : "درساً";

  return (
    <div className="bh-journey">
      <div className="bh-journey__summary">
        <div className="bh-journey__pct" aria-hidden="true">
          {ar(pct)}
          <span>٪</span>
        </div>
        <div className="bh-journey__text">
          <div className="bh-journey__title">رحلتك في السلسلة</div>
          <div className="bh-journey__line">
            أتممت <strong>{ar(done)}</strong> من {ar(safeTotal)} {lessonsLabel}
            {segments.length > 1 && (
              <>
                {" "}· اكتمل <strong>{ar(partsDone)}</strong> من {ar(segments.length)} قسماً
              </>
            )}
          </div>
        </div>
        {resume && (
          <button type="button" className="bh-btn bh-btn--quiet bh-btn--sm bh-journey__resume" onClick={resume.onPlay}>
            <span className="bh-journey__resume-label">أكمل من حيث توقفت</span>
            <bdi className="bh-journey__resume-title">
              {resume.title} · {ar(resume.pct)}٪
            </bdi>
          </button>
        )}
      </div>

      {segments.length > 1 && (
        <>
          <div
            className="bh-journey__map"
            role="img"
            aria-label={`خريطة التقدّم: اكتمل ${ar(partsDone)} من ${ar(segments.length)} قسماً، وأتممت ${ar(done)} من ${ar(safeTotal)} ${lessonsLabel}`}
          >
            {segments.map((s) => {
              const f = s.total > 0 ? Math.min(1, s.done / s.total) : 0;
              const state = f >= 1 ? "done" : f > 0 ? "part" : "none";
              return (
                <span
                  key={s.id}
                  className="bh-journey__seg"
                  data-state={state}
                  style={{ ["--fill" as string]: `${Math.round(f * 100)}%` }}
                  title={`${s.title}: أتممت ${ar(s.done)} من ${ar(s.total)}`}
                />
              );
            })}
          </div>
          <div className="bh-journey__ends" aria-hidden="true">
            <span>{segments[0].title}</span>
            <span>{segments[segments.length - 1].title}</span>
          </div>
        </>
      )}
    </div>
  );
}
