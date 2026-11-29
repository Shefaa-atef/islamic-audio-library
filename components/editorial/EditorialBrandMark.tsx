"use client";

import React from "react";

/**
 * Minimal Swappable Editorial Brand Mark — منصة «أنزله بعلمه»
 * Designed as a clean placeholder typographic/botanical seal while the new official logo is finalized.
 * To swap in the final official logo later, replace the SVG mark inside this single component.
 */
export function EditorialBrandMark({
  compact = false,
  size = "md",
}: {
  compact?: boolean;
  size?: "md" | "lg";
}) {
  const isLarge = size === "lg";

  return (
    <div className={`inline-flex items-center select-none ${isLarge ? "gap-4 sm:gap-5" : "gap-3"}`}>
      {/* Delicate hairline botanical monogram seal */}
      <span
        aria-hidden="true"
        className={`relative inline-flex items-center justify-center rounded-full border border-[#B39D7B]/75 bg-[#FAF7F1]/80 shrink-0 ${
          isLarge ? "w-16 h-16 sm:w-[72px] sm:h-[72px]" : compact ? "w-10 h-10" : "w-11 h-11"
        }`}
      >
        <svg viewBox="0 0 40 40" fill="none" className={isLarge ? "w-11 h-11" : "w-7 h-7"}>
          <circle cx="20" cy="20" r="16" stroke="#95A188" strokeWidth="0.7" strokeDasharray="2 2.5" />
          {/* Minimal botanical olive-leaf sprout */}
          <path
            d="M20 27V13"
            stroke="#55614E"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M20 19C16.5 18.5 14 16 14 12.5C17.5 12.5 19.5 15 20 19Z"
            stroke="#7A4254"
            strokeWidth="1.05"
            fill="#EFE2E5"
            fillOpacity="0.65"
          />
          <path
            d="M20 22C23.5 21.5 26 19 26 15.5C22.5 15.5 20.5 18 20 22Z"
            stroke="#55614E"
            strokeWidth="1.05"
            fill="#E4E7DE"
            fillOpacity="0.75"
          />
          <circle cx="20" cy="11.5" r="1.4" fill="#B39D7B" />
        </svg>
      </span>

      <div className="flex flex-col text-right">
        <span
          className={`font-ed-display font-medium text-[#2E2D28] leading-[1.15] whitespace-nowrap ${
            isLarge ? "text-[30px] sm:text-[36px]" : "text-[21px] sm:text-[23px]"
          }`}
        >
          أَنزَلَهُ بِعِلْمِهِ
        </span>
        <span
          className={`text-[#69665D] font-normal leading-tight whitespace-nowrap ${
            isLarge ? "text-[13.5px] sm:text-[14.5px] mt-1.5" : "text-[11.5px] mt-0.5 hidden sm:block"
          }`}
        >
          الأستاذة فاطمة حجازي
        </span>
      </div>
    </div>
  );
}
