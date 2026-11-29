"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Download,
  Loader2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAudioPlayer } from "./AudioPlayerContext";
import { formatDuration } from "@/lib/format";

const RATES = [1, 1.25, 1.5, 1.75, 2];
const SLEEP_OPTIONS = [
  { label: "إيقاف المؤقت", value: null },
  { label: "15 دقيقة", value: 15 },
  { label: "30 دقيقة", value: 30 },
  { label: "60 دقيقة", value: 60 },
];

export function AudioPlayerBar() {
  const {
    currentLesson,
    isPlaying,
    isLoading,
    error,
    currentTime,
    duration,
    playbackRate,
    volume,
    isMuted,
    sleepMinutesLeft,
    togglePlay,
    seek,
    skipBy,
    playNext,
    playPrevious,
    setPlaybackRate,
    setVolume,
    toggleMute,
    setSleepTimer,
    closePlayer,
    hasNext,
    hasPrevious,
  } = useAudioPlayer();

  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showRemainingTime, setShowRemainingTime] = useState(false);

  if (!currentLesson) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const remainingTime = Math.max(0, duration - currentTime);

  const cycleRate = () => {
    const idx = RATES.indexOf(playbackRate);
    const next = RATES[(idx + 1) % RATES.length];
    setPlaybackRate(next);
  };

  return (
    <div role="region" aria-label="مشغّل الدروس الصوتية" className="bh-page bh-player">
      <div className="max-w-[76rem] mx-auto px-4 sm:px-8 pt-4 pb-3.5 sm:pb-4">
        {/* Progress bar row */}
        <div className="flex items-center gap-3.5 mb-3" dir="ltr">
          <span className="text-[13px] sm:text-[13.5px] font-medium tabular-nums text-[#4c5a4d] w-12 text-right select-none">
            {formatDuration(currentTime)}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={1}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="شريط تقدم التسجيل الصوتي"
              className="audio-range w-full"
              style={{
                background: `linear-gradient(to right, #8c3a50 ${progressPct}%, #d8dfcc ${progressPct}%)`,
                height: "7px",
                borderRadius: "999px",
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowRemainingTime(!showRemainingTime)}
            title="انقر للتبديل بين إجمالي الوقت والوقت المتبقي"
            className="text-[13px] sm:text-[13.5px] font-medium tabular-nums text-[#4c5a4d] hover:text-[#8c3a50] w-14 text-left select-none cursor-pointer transition-colors"
          >
            {showRemainingTime ? `-${formatDuration(remainingTime)}` : formatDuration(duration)}
          </button>
        </div>

        {/* Main controls row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Lesson info */}
          <div className="min-w-0 flex-1 max-w-md lg:max-w-lg">
            <Link
              href={`/lessons/${currentLesson.id}`}
              className="block font-bold text-[1.45rem] sm:text-[1.65rem] leading-tight text-[#1e2a22] hover:text-[#8c3a50] truncate transition-colors"
              style={{ fontFamily: '"Markazi Text", "Amiri", Georgia, serif' }}
            >
              {currentLesson.title}
            </Link>
            <div className="flex items-center gap-2 text-[13.5px] text-[#4c5a4d] mt-0.5">
              <span className="font-medium text-[#3b5442] truncate">{currentLesson.category}</span>
              {error && (
                <>
                  <span aria-hidden="true" className="text-[#b4bea6]">·</span>
                  <span className="text-[#8c3a50] truncate">{error}</span>
                </>
              )}
              {sleepMinutesLeft !== null && (
                <>
                  <span aria-hidden="true" className="text-[#b4bea6]">·</span>
                  <span className="text-[#8c3a50] inline-flex items-center gap-1 font-medium shrink-0">
                    <Moon className="w-3.5 h-3.5" />
                    يتوقف بعد {sleepMinutesLeft} د
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Center Playback Controls (LTR media layout) */}
          <div dir="ltr" className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={playPrevious}
              disabled={!hasPrevious}
              title="الدرس السابق"
              aria-label="الدرس السابق"
              className="bh-player__ghost"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => skipBy(-15)}
              title="تراجع 15 ثانية"
              aria-label="تراجع 15 ثانية"
              className="bh-player__ghost text-[13.5px] font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">-15</span>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
              className="bh-player__play mx-1"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skipBy(15)}
              title="تقديم 15 ثانية"
              aria-label="تقديم 15 ثانية"
              className="bh-player__ghost text-[13.5px] font-medium"
            >
              <span className="hidden sm:inline">+15</span>
              <RotateCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={playNext}
              disabled={!hasNext}
              title="الدرس التالي"
              aria-label="الدرس التالي"
              className="bh-player__ghost"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Utility controls */}
          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={cycleRate}
              title="سرعة التشغيل"
              className="bh-player__iconbtn text-[13.5px] font-semibold px-3"
              dir="ltr"
            >
              {playbackRate}x
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowSleepMenu(false);
                  setShowVolumeSlider(!showVolumeSlider);
                }}
                title={isMuted ? "إلغاء كتم الصوت" : "مستوى الصوت"}
                aria-label={isMuted ? "إلغاء كتم الصوت" : "مستوى الصوت"}
                data-active={isMuted || volume === 0 ? "true" : undefined}
                className="bh-player__iconbtn"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-[18px] h-[18px]" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-[18px] h-[18px]" />
                ) : (
                  <Volume2 className="w-[18px] h-[18px]" />
                )}
              </button>

              {showVolumeSlider && (
                <div className="bh-player__popover absolute bottom-14 -left-10 sm:left-0 w-44 p-4 z-50">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="text-[13.5px] font-semibold text-[#8c3a50] hover:underline cursor-pointer"
                    >
                      {isMuted ? "إلغاء الكتم" : "كتم"}
                    </button>
                    <span className="text-[13px] font-medium tabular-nums text-[#4c5a4d]">
                      {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    aria-label="مستوى الصوت"
                    className="w-full h-2 bg-[#d8dfcc] accent-[#8c3a50] rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowVolumeSlider(false);
                  setShowSleepMenu((v) => !v);
                }}
                title="مؤقت النوم"
                aria-label="مؤقت النوم"
                data-active={sleepMinutesLeft !== null ? "true" : undefined}
                className="bh-player__iconbtn"
              >
                <Moon className="w-[18px] h-[18px]" />
              </button>
              {showSleepMenu && (
                <div className="bh-player__popover absolute bottom-14 left-0 w-40 py-1.5 z-50">
                  {SLEEP_OPTIONS.map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => {
                        setSleepTimer(opt.value);
                        setShowSleepMenu(false);
                      }}
                      className="w-full text-right px-4 py-2.5 text-[13.5px] hover:bg-[#e8ecdf] text-[#1e2a22] hover:text-[#8c3a50] transition-colors cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href={currentLesson.audioUrl}
              download
              target="_blank"
              rel="noreferrer"
              title="تحميل الملف الصوتي MP3"
              aria-label="تحميل الملف الصوتي MP3"
              className="bh-player__iconbtn"
            >
              <Download className="w-[18px] h-[18px]" />
            </a>

            <button
              type="button"
              onClick={closePlayer}
              title="إغلاق المشغل"
              aria-label="إغلاق المشغل"
              className="bh-player__ghost"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
