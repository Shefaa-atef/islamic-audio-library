"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type RevealVariant = "unmask" | "folio" | "arch" | "ledger" | "fade";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  className?: string;
}

/**
 * Museum & Editorial Scroll Reveal
 * Uses IntersectionObserver to trigger once when entering the viewport.
 * Variants:
 * - "unmask": clip-path curtain reveal for editorial chapter headings
 * - "folio": weighted heirloom paper unfurl for stationery sheets
 * - "arch": soft botanical bloom for arched archival shapes
 * - "ledger": crisp staggered line settlement for index & lesson rows
 * - "fade": quiet editorial entrance
 */
export function ScrollReveal({
  children,
  variant = "folio",
  delayMs = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }

    const reveal = () => {
      setRevealed(true);
    };

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      // Reveal if already inside OR scrolled past above the viewport (e.g. anchor jump)
      if (rect.top < window.innerHeight * 0.96) {
        reveal();
        return true;
      }
      return false;
    };

    if (checkVisible()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            reveal();
            observer.disconnect();
            window.removeEventListener("scroll", onScrollFallback);
            break;
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -2% 0px" }
    );

    const onScrollFallback = () => {
      if (checkVisible()) {
        observer.disconnect();
        window.removeEventListener("scroll", onScrollFallback);
      }
    };

    observer.observe(el);
    window.addEventListener("scroll", onScrollFallback, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollFallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={variant}
      data-visible={revealed ? "true" : "false"}
      className={`ed-sr ${className}`}
    >
      <div
        className="ed-sr-inner"
        style={delayMs > 0 ? ({ transitionDelay: `${delayMs}ms` } as React.CSSProperties) : undefined}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Eased Arabic-Indic Archival Numeral Roll-Up
 * Counts smoothly from 0 to target when scrolled into view (e.g. ٥٧ and ٣٢٢).
 */
export function CountUpArabic({ value, durationMs = 1100 }: { value: number; durationMs?: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    const runAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        // Cubic ease-out for calm archival settling
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(eased * value));
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          setDisplay(value);
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, durationMs]);

  return <span ref={ref}>{display.toLocaleString("ar-EG")}</span>;
}

/**
 * Whisper-Thin Silk Reading Progress Thread
 * Glides cleanly across the very top edge of the viewport as the visitor scrolls.
 */
export function ReadingProgressRibbon() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement | null>(null);
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin || typeof window === "undefined") return;
    const bar = barRef.current;
    if (!bar) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isAdmin, pathname]);

  if (isAdmin) return null;

  return (
    <div aria-hidden="true" className="ed-reading-track">
      <div ref={barRef} className="ed-reading-bar" />
    </div>
  );
}

/**
 * Subtle Botanical Micro-Parallax
 * Gently drifts decorative botanical elements along the Y-axis on scroll (GPU translate3d).
 */
export function useSubtleParallax(speed = 0.08) {
  const ref = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    const baseTransform = el.dataset.baseTransform || "";
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const delta = (rect.top + rect.height / 2 - viewportCenter) * speed;
      const clamped = Math.max(-28, Math.min(28, delta));
      el.style.transform = `${baseTransform} translate3d(0, ${clamped.toFixed(1)}px, 0)`.trim();
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [speed]);

  return ref;
}

