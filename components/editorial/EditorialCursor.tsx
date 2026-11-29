"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type CursorMode = "default" | "link" | "listen" | "explore" | "zoom" | "text";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

/**
 * Bespoke "Illuminated Qalam & Rub el Hizb" Editorial Cursor
 * Crafted specifically for «أنزله بعلمه» (Quranic Manuscript & Botanical Editorial Aesthetic):
 * - Zero-lag sculpted Calligraphy Nib (Qalam) SVG pointer anchored at exact tip pixel (0, 0).
 * - Velocity-reactive antique-gold 8-pointed Rub el Hizb geometric filigree compass trailing softly.
 * - Whisper-faint evaporating watercolor-gold calligraphic ink ribbon (<canvas>, pauses when idle).
 * - Contextual archival seals («استمعي» / «تكبير») on play medallions & mind maps.
 * - 8-pointed gold star bloom on click; yields to native I-beam on inputs, off on touch & /admin.
 */
export function EditorialCursor() {
  const pathname = usePathname();
  const nibRef = useRef<HTMLDivElement | null>(null);
  const compassRef = useRef<HTMLDivElement | null>(null);
  const compassSpinRef = useRef<SVGSVGElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const pulseRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    if (typeof window === "undefined") return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    document.documentElement.dataset.editorialCursor = "true";

    const nib = nibRef.current;
    const compass = compassRef.current;
    const compassSpin = compassSpinRef.current;
    const label = labelRef.current;
    const pulse = pulseRef.current;
    const canvas = canvasRef.current;
    if (!nib || !compass || !compassSpin || !label || !pulse || !canvas) return;

    const ctx = canvas.getContext("2d");
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeCanvas();

    let mouseX = -120;
    let mouseY = -120;
    let prevX = -120;
    let prevY = -120;
    let compassX = -120;
    let compassY = -120;
    let rotationDeg = 0;
    let visible = false;
    let currentMode: CursorMode = "default";
    let isPressed = false;
    let rafId = 0;
    let running = false;

    const trail: TrailPoint[] = [];
    const MAX_TRAIL = 16;

    const setMode = (mode: CursorMode) => {
      if (mode === currentMode) return;
      currentMode = mode;
      compass.dataset.mode = mode;
      nib.dataset.mode = mode;

      if (mode === "listen") {
        label.textContent = "استمعي";
      } else if (mode === "zoom") {
        label.textContent = "تكبير";
      } else {
        label.textContent = "";
      }
    };

    const detectMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return "default";
      if (target.closest("input, textarea, select, [contenteditable='true']")) {
        return "text";
      }
      const explicit = target.closest<HTMLElement>("[data-cursor]");
      const explicitMode = explicit?.dataset.cursor;
      if (explicitMode === "listen" || explicitMode === "explore" || explicitMode === "zoom") {
        return explicitMode;
      }
      if (target.closest("a, button, [role='button'], [role='menuitem'], summary")) {
        return "link";
      }
      return "default";
    };

    const ensureLoop = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        compassX = mouseX + 8;
        compassY = mouseY + 8;
        prevX = mouseX;
        prevY = mouseY;
        visible = true;
        nib.dataset.visible = "true";
        compass.dataset.visible = "true";
      }

      // Exact tip sits at (mouseX, mouseY) with zero lag
      nib.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      const mode = detectMode(e.target);
      setMode(mode);

      // Push subtle calligraphic ink point when moving on canvas/links (not inputs)
      const dx = mouseX - prevX;
      const dy = mouseY - prevY;
      const dist = Math.hypot(dx, dy);
      if (mode !== "text" && dist > 2.2) {
        trail.push({ x: mouseX, y: mouseY, age: 0 });
        if (trail.length > MAX_TRAIL) trail.shift();
        // Gently rotate the Rub el Hizb compass proportional to glide velocity
        rotationDeg += Math.max(-3.5, Math.min(3.5, (dx + dy * 0.4) * 0.08));
        prevX = mouseX;
        prevY = mouseY;
      }

      ensureLoop();
    };

    const onMouseDown = (e: MouseEvent) => {
      isPressed = true;
      nib.dataset.pressed = "true";
      compass.dataset.pressed = "true";

      // Crisp 8-pointed gold star bloom at exact click point
      pulse.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      pulse.classList.remove("ed-pulse-active");
      void pulse.offsetWidth;
      pulse.classList.add("ed-pulse-active");
      ensureLoop();
    };

    const onMouseUp = () => {
      isPressed = false;
      delete nib.dataset.pressed;
      delete compass.dataset.pressed;
    };

    const onMouseLeave = () => {
      visible = false;
      delete nib.dataset.visible;
      delete compass.dataset.visible;
      trail.length = 0;
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onMouseEnter = () => {
      if (mouseX >= 0 && mouseY >= 0) {
        visible = true;
        nib.dataset.visible = "true";
        compass.dataset.visible = "true";
        ensureLoop();
      }
    };

    const tick = () => {
      // In default mode, compass nestles softly around the nib body (+8, +8);
      // on interactive targets it centers cleanly right on the tip!
      const offset = currentMode === "default" ? 9 : 0;
      const targetX = mouseX + offset;
      const targetY = mouseY + offset;

      const ease = isPressed ? 0.24 : 0.16;
      const diffX = targetX - compassX;
      const diffY = targetY - compassY;
      compassX += diffX * ease;
      compassY += diffY * ease;

      compass.style.transform = `translate3d(${compassX.toFixed(2)}px, ${compassY.toFixed(2)}px, 0)`;
      const modeAngleBoost = currentMode === "link" || currentMode === "explore" ? 45 : 0;
      compassSpin.style.transform = `rotate(${(rotationDeg + modeAngleBoost).toFixed(1)}deg)`;

      // Draw whisper-faint tapered calligraphic ink ribbon
      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].age += 1;
          if (trail[i].age > 14) {
            trail.splice(i, 1);
          }
        }

        if (trail.length > 1 && visible && currentMode !== "text") {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const life = 1 - p1.age / 14;
            const segRatio = i / trail.length;
            const alpha = Math.max(0, life * segRatio * 0.24);
            const width = Math.max(0.35, life * segRatio * 1.9);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle =
              currentMode === "link" || currentMode === "explore"
                ? `rgba(197, 174, 135, ${alpha.toFixed(3)})`
                : `rgba(154, 102, 114, ${alpha.toFixed(3)})`;
            ctx.lineWidth = width;
            ctx.stroke();
          }
        }
      }

      // Pause rAF automatically when completely settled & trail evaporated (0% idle CPU)
      if (Math.abs(diffX) < 0.15 && Math.abs(diffY) < 0.15 && trail.length === 0) {
        running = false;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      delete document.documentElement.dataset.editorialCursor;
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      {/* Whisper-faint calligraphic ink ribbon canvas */}
      <canvas ref={canvasRef} aria-hidden="true" className="ed-cursor-trail" />

      {/* Tactile 8-pointed antique-gold click star bloom */}
      <div ref={pulseRef} aria-hidden="true" className="ed-cursor-pulse">
        <svg viewBox="0 0 48 48" width="48" height="48" fill="none">
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="3"
            stroke="#C5AE87"
            strokeWidth="1.2"
          />
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="3"
            stroke="#7A4254"
            strokeWidth="1"
            strokeOpacity="0.65"
            transform="rotate(45 24 24)"
          />
        </svg>
      </div>

      {/* Trailing Rub el Hizb Filigree Compass / Contextual Editorial Seal */}
      <div ref={compassRef} aria-hidden="true" className="ed-cursor-compass">
        <svg
          ref={compassSpinRef}
          className="ed-cursor-compass-svg"
          viewBox="0 0 64 64"
          fill="none"
        >
          {/* Outer 8-pointed Rub el Hizb geometric filigree (two softly rounded intersecting squares) */}
          <rect
            className="ed-compass-sq-a"
            x="12"
            y="12"
            width="40"
            height="40"
            rx="5"
            strokeWidth="1.15"
          />
          <rect
            className="ed-compass-sq-b"
            x="12"
            y="12"
            width="40"
            height="40"
            rx="5"
            strokeWidth="1.15"
            transform="rotate(45 32 32)"
          />
          {/* Quiet inner circle framing archival seals */}
          <circle
            className="ed-compass-ring"
            cx="32"
            cy="32"
            r="22"
            strokeWidth="0.9"
          />
        </svg>
        <span ref={labelRef} className="ed-cursor-label" />
      </div>

      {/* Zero-Lag Sculpted Calligraphy Qalam Nib Pointer (exact tip at top-left 0,0) */}
      <div ref={nibRef} aria-hidden="true" className="ed-cursor-qalam">
        <svg viewBox="0 0 28 28" width="26" height="26" fill="none">
          {/* Warm ivory luminous outer halo so nib reads crisply over both dark berry & light cotton */}
          <path
            d="M2.2 2.2 C8.5 3.4 15.2 7.2 20.6 12.6 L17.0 15.2 L19.1 17.3 Q18.1 18.4 17.3 19.1 L15.2 17.0 L12.6 20.6 C7.2 15.2 3.4 8.5 2.2 2.2 Z"
            stroke="#FAF7F1"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Sculpted Calligraphy Nib Body */}
          <path
            className="ed-qalam-body"
            d="M2.2 2.2 C8.5 3.4 15.2 7.2 20.6 12.6 L17.0 15.2 L19.1 17.3 Q18.1 18.4 17.3 19.1 L15.2 17.0 L12.6 20.6 C7.2 15.2 3.4 8.5 2.2 2.2 Z"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Fine Gold Ink Slit */}
          <line
            className="ed-qalam-slit"
            x1="3.4"
            y1="3.4"
            x2="11.6"
            y2="11.6"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          {/* Signature Calligraphy Nib Breather Eye */}
          <circle
            className="ed-qalam-eye"
            cx="12.2"
            cy="12.2"
            r="1.9"
            strokeWidth="1"
          />
        </svg>
      </div>
    </>
  );
}
