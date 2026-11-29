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
    <div
      role="region"
      aria-label="مشغّل الدروس الصوتية"
      className="editorial-root fixed bottom-0 inset-x-0 z-50 border-t border-[#D6CEC0] bg-[#FAF7F1]/97 backdrop-blur-md shadow-[0_-12px_36px_rgba(46,45,40,0.09)]"
    >
      {/* Whisper-fine inset antique-gold top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[3px] h-[1px] bg-[#C5AE87]/40"
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-14 py-3.5 sm:py-4">
        {/* Progress bar row */}
        <div className="flex items-center gap-3.5 mb-3" dir="ltr">
          <span className="font-ed-ui text-[13px] sm:text-[13.5px] font-medium tabular-nums text-[#57554D] w-12 text-right select-none">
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
                background: `linear-gradient(to right, #7A4254 ${progressPct}%, #E3DDD3 ${progressPct}%)`,
                height: "7px",
                borderRadius: "999px",
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowRemainingTime(!showRemainingTime)}
            title="انقر للتبديل بين إجمالي الوقت والوقت المتبقي"
            className="font-ed-ui text-[13px] sm:text-[13.5px] font-medium tabular-nums text-[#57554D] hover:text-[#7A4254] w-14 text-left select-none cursor-pointer transition-colors"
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
              className="block font-ed-display font-medium text-[20px] sm:text-[23px] text-[#2E2D28] hover:text-[#7A4254] truncate transition-colors leading-snug"
            >
              {currentLesson.title}
            </Link>
            <div className="flex items-center gap-2 text-[13.5px] text-[#57554D] mt-0.5">
              <span className="text-[#55614E] font-medium truncate">{currentLesson.category}</span>
              {error && (
                <>
                  <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                  <span className="text-[#9E3A47] truncate">{error}</span>
                </>
              )}
              {sleepMinutesLeft !== null && (
                <>
                  <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                  <span className="text-[#7A4254] inline-flex items-center gap-1 font-medium shrink-0">
                    <Moon className="w-3.5 h-3.5" />
                    يتوقف بعد {sleepMinutesLeft} د
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Center Playback Controls (Standard LTR media layout) */}
          <div dir="ltr" className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={playPrevious}
              disabled={!hasPrevious}
              title="الدرس السابق"
              aria-label="الدرس السابق"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[#55614E] hover:text-[#7A4254] hover:bg-[#EFE2E5]/70 disabled:opacity-30 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => skipBy(-15)}
              title="تراجع 15 ثانية"
              aria-label="تراجع 15 ثانية"
              className="h-10 sm:h-11 px-3 rounded-full text-[#55614E] hover:text-[#7A4254] hover:bg-[#EFE2E5]/70 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline font-ed-ui text-[13.5px] font-medium tabular-nums">-15</span>
            </button>

            {/* Generous Double-Halo Muted-Berry Play/Pause Medallion */}
            <button
              type="button"
              data-cursor="listen"
              onClick={togglePlay}
              aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
              className="w-[52px] h-[52px] sm:w-[56px] sm:h-[56px] rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] flex items-center justify-center ring-1 ring-[#C799A3]/80 ring-offset-[4px] ring-offset-[#FAF7F1] hover:ring-[#7A4254] shadow-[0_6px_20px_rgba(122,66,84,0.22)] transition-all active:scale-95 cursor-pointer mx-1.5"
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
              className="h-10 sm:h-11 px-3 rounded-full text-[#55614E] hover:text-[#7A4254] hover:bg-[#EFE2E5]/70 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="hidden sm:inline font-ed-ui text-[13.5px] font-medium tabular-nums">+15</span>
              <RotateCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={playNext}
              disabled={!hasNext}
              title="الدرس التالي"
              aria-label="الدرس التالي"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[#55614E] hover:text-[#7A4254] hover:bg-[#EFE2E5]/70 disabled:opacity-30 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Utility controls matching Navbar circular button sizing */}
          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={cycleRate}
              title="سرعة التشغيل"
              className="min-h-[42px] sm:min-h-[44px] px-3.5 rounded-full border border-[#D5D1C7] bg-[#F5F1E9]/85 font-ed-ui text-[13.5px] font-medium tabular-nums text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1] transition-colors cursor-pointer"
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
                className={`w-[42px] h-[42px] sm:w-[44px] sm:h-[44px] rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                  isMuted || volume === 0
                    ? "border-[#C799A3] bg-[#EFE2E5]/70 text-[#7A4254]"
                    : "border-[#D5D1C7] bg-[#F5F1E9]/85 text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1]"
                }`}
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
                <div className="absolute bottom-14 -left-10 sm:left-0 w-44 p-4 rounded-[16px] border border-[#D8D0C2] bg-[#FAF7F1] shadow-[0_14px_34px_rgba(46,45,40,0.14)] z-50">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="text-[13.5px] font-medium text-[#7A4254] hover:underline cursor-pointer"
                    >
                      {isMuted ? "إلغاء الكتم" : "كتم"}
                    </button>
                    <span className="text-[13px] font-medium tabular-nums text-[#57554D]">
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
                    className="w-full h-2 bg-[#E3DDD3] accent-[#7A4254] rounded-lg cursor-pointer"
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
                className={`w-[42px] h-[42px] sm:w-[44px] sm:h-[44px] rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                  sleepMinutesLeft !== null
                    ? "border-[#7A4254] bg-[#EFE2E5]/70 text-[#7A4254]"
                    : "border-[#D5D1C7] bg-[#F5F1E9]/85 text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1]"
                }`}
              >
                <Moon className="w-[18px] h-[18px]" />
              </button>
              {showSleepMenu && (
                <div className="absolute bottom-14 left-0 w-40 rounded-[16px] border border-[#D8D0C2] bg-[#FAF7F1] shadow-[0_14px_34px_rgba(46,45,40,0.14)] py-1.5 z-50">
                  {SLEEP_OPTIONS.map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => {
                        setSleepTimer(opt.value);
                        setShowSleepMenu(false);
                      }}
                      className="w-full text-right px-4 py-2.5 text-[13.5px] hover:bg-[#EFE2E5]/60 text-[#2E2D28] hover:text-[#7A4254] transition-colors cursor-pointer"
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
              className="w-[42px] h-[42px] sm:w-[44px] sm:h-[44px] rounded-full border border-[#D5D1C7] bg-[#F5F1E9]/85 text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1] inline-flex items-center justify-center transition-colors"
            >
              <Download className="w-[18px] h-[18px]" />
            </a>

            <button
              type="button"
              onClick={closePlayer}
              title="إغلاق المشغل"
              aria-label="إغلاق المشغل"
              className="w-[42px] h-[42px] sm:w-[44px] sm:h-[44px] rounded-full text-[#57554D] hover:text-[#7A4254] hover:bg-[#EFE2E5]/70 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
