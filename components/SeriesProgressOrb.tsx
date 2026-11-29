"use client";

import React from "react";
import { CheckCircle2, Sparkles } from "lucide-react";

interface SeriesProgressOrbProps {
  completedCount: number;
  totalCount: number;
  variant?: "hero" | "compact";
  /** "botanical" restyles for the homepage; default keeps the original look. */
  tone?: "default" | "botanical";
}

function getMotivationalMessage(pct: number): string {
  if (pct >= 100) return "ما شاء الله! أتممت السلسلة كاملة";
  if (pct >= 75) return "أوشكت على الإتمام، بارك الله في همّتك!";
  if (pct >= 50) return "تجاوزت النصف! واصل الاستماع والإنجاز";
  if (pct > 0) return "بداية طيبة! استمر في المتابعة";
  return "ابدأ رحلتك في هذه السلسلة المباركة";
}

export function SeriesProgressOrb({
  completedCount,
  totalCount,
  variant = "hero",
  tone = "default",
}: SeriesProgressOrbProps) {
  const bot = tone === "botanical";
  const safeTotal = Math.max(0, totalCount);
  const safeCompleted = Math.min(safeTotal, Math.max(0, completedCount));
  const pct = safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;
  const isDone = safeTotal > 0 && pct >= 100;

  if (variant === "compact") {
    const size = 44;
    const stroke = 4;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    const gradId = isDone ? "orb-grad-done-sm" : "orb-grad-prog-sm";

    return (
      <div
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
        title={`إنجازك: ${safeCompleted} من ${safeTotal} درساً (${pct}%)`}
      >
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id="orb-grad-prog-sm" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={bot ? "#8C3A50" : "#8E3A7A"} />
              <stop offset="100%" stopColor={bot ? "#8C3A50" : "#B8559B"} />
            </linearGradient>
            <linearGradient id="orb-grad-done-sm" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={bot ? "#3B5442" : "#2E5741"} />
              <stop offset="100%" stopColor={bot ? "#3B5442" : "#4F8A6A"} />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill={bot ? "transparent" : isDone ? "#EBF4EE" : "#FAF3F6"}
            stroke={bot ? "#D8DFCC" : isDone ? "#C8DFCF" : "#EAD5E1"}
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span
          className={`absolute text-[10px] font-extrabold leading-none ${
            bot ? (isDone ? "text-[#3B5442]" : "text-[#8C3A50]") : isDone ? "text-[#2E5741]" : "text-[#8E3A7A]"
          }`}
        >
          {pct}%
        </span>
      </div>
    );
  }

  if (bot) {
    const bSize = 92;
    const bStroke = 3;
    const br = (bSize - bStroke) / 2 - 4;
    const bCirc = 2 * Math.PI * br;
    const bOffset = bCirc - (pct / 100) * bCirc;
    return (
      <div className="flex items-center gap-5">
        <div className="relative shrink-0" style={{ width: bSize, height: bSize }}>
          <svg width={bSize} height={bSize} className="-rotate-90" aria-hidden="true">
            <circle cx={bSize / 2} cy={bSize / 2} r={br + 4} fill="none" stroke="#B4BEA6" strokeWidth={1} />
            <circle cx={bSize / 2} cy={bSize / 2} r={br} fill="none" stroke="#D8DFCC" strokeWidth={bStroke} />
            <circle
              cx={bSize / 2}
              cy={bSize / 2}
              r={br}
              fill="none"
              stroke={isDone ? "#3B5442" : "#8C3A50"}
              strokeWidth={bStroke}
              strokeLinecap="round"
              strokeDasharray={bCirc}
              strokeDashoffset={bOffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <span
            className="absolute inset-0 flex items-center justify-center text-[#1E2A22]"
            style={{ fontFamily: "var(--font-text)", fontWeight: 600, fontSize: "1.6rem", lineHeight: 1 }}
          >
            {pct.toLocaleString("ar-EG")}٪
          </span>
        </div>
        <div className="min-w-0">
          <div style={{ fontFamily: "var(--font-text)", fontWeight: 600, fontSize: "1.35rem", lineHeight: 1.3 }}>
            تقدّمك: {safeCompleted.toLocaleString("ar-EG")} من {safeTotal.toLocaleString("ar-EG")}{" "}
            {safeTotal === 1 ? "درس" : "درساً"}
          </div>
          <p className="mt-1 text-[0.9375rem] leading-relaxed text-[#4C5A4D]">{getMotivationalMessage(pct)}</p>
        </div>
      </div>
    );
  }

  // Hero glossy circular orb card
  const size = 112;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const gradId = isDone ? "orb-grad-done-lg" : "orb-grad-prog-lg";

  return (
    <div className="rounded-3xl bg-white/95 border border-[#EAD5E1] p-5 shadow-[0_10px_30px_rgba(142,58,122,0.07)] flex items-center gap-4 sm:gap-5 max-w-sm">
      {/* Glossy Circular Progress Orb */}
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90 drop-shadow-xs">
          <defs>
            <linearGradient id="orb-grad-prog-lg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6F2B5F" />
              <stop offset="55%" stopColor="#8E3A7A" />
              <stop offset="100%" stopColor="#D68FBF" />
            </linearGradient>
            <linearGradient id="orb-grad-done-lg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#234432" />
              <stop offset="55%" stopColor="#2E5741" />
              <stop offset="100%" stopColor="#5FA37D" />
            </linearGradient>
            <radialGradient id="orb-inner-glow" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor={isDone ? "#EBF4EE" : "#FAF3F6"} />
            </radialGradient>
          </defs>

          {/* Soft inner glossy sphere */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r - stroke / 2}
            fill="url(#orb-inner-glow)"
          />

          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={isDone ? "#C8DFCF" : "#F0DCE8"}
            strokeWidth={stroke}
          />

          {/* Animated progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Percentage Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-serif-arabic text-2xl font-extrabold leading-none ${
              isDone ? "text-[#2E5741]" : "text-[#8E3A7A]"
            }`}
          >
            {pct}%
          </span>
          <span className="text-[10px] font-semibold text-[#6E4E65] mt-1">
            مكتمل
          </span>
        </div>
      </div>

      {/* Text & Motivation */}
      <div className="min-w-0 flex-1 text-right">
        <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E5741] bg-[#EBF4EE] border border-[#C8DFCF] px-2.5 py-0.5 rounded-full mb-1.5">
          {isDone ? (
            <CheckCircle2 className="w-3 h-3" />
          ) : (
            <Sparkles className="w-3 h-3" />
          )}
          <span>تقدّمك الشخصي</span>
        </div>

        <div className="font-serif-arabic text-base sm:text-lg font-bold text-[#2B1626] leading-snug">
          {safeCompleted} من {safeTotal}{" "}
          {safeTotal === 1 ? "درس" : "درساً"}
        </div>

        <p className="text-[11px] sm:text-xs text-[#5C3D55] mt-1 leading-relaxed">
          {getMotivationalMessage(pct)}
        </p>
      </div>
    </div>
  );
}
