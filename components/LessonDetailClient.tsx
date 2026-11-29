"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Headphones,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
} from "lucide-react";
import { normalizeMindMapImages, type Lesson, type Series } from "@/lib/types";
import { useAudioPlayer } from "./AudioPlayerContext";
import { EditorialLessonRow } from "./editorial/EditorialLessonRow";
import { formatDuration } from "@/lib/format";
import { ShareMenu } from "./ShareMenu";

export function LessonDetailClient({
  lesson,
  series,
  relatedLessons,
  sheikhName,
}: {
  lesson: Lesson;
  series: Series | null;
  relatedLessons: Lesson[];
  sheikhName: string;
}) {
  const {
    currentLesson,
    isPlaying,
    playLesson,
    togglePlay,
    seek,
    skipBy,
    currentTime,
    duration,
    progressMap,
    toggleLessonCompleted,
  } = useAudioPlayer();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const mindMaps = useMemo(
    () => normalizeMindMapImages(lesson.mindMapImages),
    [lesson.mindMapImages]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft" && mindMaps.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % mindMaps.length));
      }
      if (e.key === "ArrowRight" && mindMaps.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + mindMaps.length) % mindMaps.length
        );
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, mindMaps.length]);

  const isCurrent = currentLesson?.id === lesson.id;
  const isThisPlaying = isCurrent && isPlaying;

  const queueToUse = relatedLessons.length > 0 ? relatedLessons : [lesson];
  const otherRelatedLessons = relatedLessons.filter((l) => l.id !== lesson.id);
  const currentIndex = queueToUse.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? queueToUse[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < queueToUse.length - 1
      ? queueToUse[currentIndex + 1]
      : null;

  const handlePrimaryPlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playLesson(lesson, queueToUse);
    }
  };

  const activeDuration = isCurrent && duration > 0 ? duration : lesson.durationSeconds || 0;
  const activeCurrentTime = isCurrent ? currentTime : 0;
  const progressPct =
    activeDuration > 0 ? Math.min(100, (activeCurrentTime / activeDuration) * 100) : 0;

  const seriesDoneCount = series
    ? queueToUse.filter((l) => progressMap[l.id]?.completed).length
    : 0;
  const seriesPct =
    series && queueToUse.length > 0
      ? Math.min(100, Math.round((seriesDoneCount / queueToUse.length) * 100))
      : 0;

  return (
    <main className="editorial-paper-canvas flex-1">
      <div className="max-w-[1160px] mx-auto w-full px-5 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-20">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="مسار الدرس"
          className="mb-7 flex flex-wrap items-center gap-2 text-[13.5px] font-medium"
        >
          <Link
            href="/"
            className="text-[#7A4254] hover:text-[#5E2F3F] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>المنصة الرئيسية</span>
          </Link>
          {series && (
            <>
              <ChevronLeft className="w-3.5 h-3.5 text-[#B39D7B]" />
              <Link
                href={`/series/${series.id}`}
                className="text-[#55614E] hover:text-[#7A4254] transition-colors"
              >
                سلسلة: {series.title}
              </Link>
            </>
          )}
        </nav>

        {/* Main Lesson Heirloom Stationery Sheet */}
        <article className="relative rounded-[22px] bg-[#FAF7F1]/92 border border-[#D8D0C2] p-2.5 sm:p-3">
          <div className="rounded-[14px] border border-[#C5AE87]/45 overflow-hidden">
            {/* Lesson Header + Embedded Heirloom Player */}
            <div className="px-6 sm:px-10 lg:px-12 py-8 sm:py-10 border-b border-[#E5E0D5]">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium mb-3">
                {lesson.episodeNumber != null && (
                  <>
                    <span className="text-[#7A4254]">
                      الدرس رقم {lesson.episodeNumber.toLocaleString("ar-EG")}
                    </span>
                    <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                  </>
                )}
                <span className="text-[#55614E]">{lesson.category}</span>
                {series && (
                  <>
                    <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                    <Link
                      href={`/series/${series.id}`}
                      className="text-[#57554D] hover:text-[#7A4254] transition-colors"
                    >
                      تابع لسلسلة «{series.title}»
                    </Link>
                  </>
                )}
              </div>

              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="min-w-0 flex-1">
                  <h1 className="font-ed-display font-medium text-[28px] sm:text-[40px] leading-[1.25] text-[#6E3B4C]">
                    {lesson.title}
                  </h1>

                  <p className="mt-2.5 text-[14.5px] text-[#57554D]">
                    {sheikhName.startsWith("الأستاذة") ? sheikhName : `الأستاذة ${sheikhName}`}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[#69665D]">
                    {lesson.durationSeconds > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#7A4254]" />
                        <span>{formatDuration(lesson.durationSeconds)}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Headphones className="w-3.5 h-3.5 text-[#95A188]" />
                      <span>
                        عدد مرات الاستماع: {lesson.playsCount.toLocaleString("ar-EG")}
                      </span>
                    </span>
                  </div>
                </div>

                {series && queueToUse.length > 0 && (
                  <div className="w-full lg:w-[230px] shrink-0 pt-2">
                    <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                      <span className="text-[#57554D]">تقدّمكِ في السلسلة</span>
                      <span className="font-medium text-[#7A4254]">
                        {seriesDoneCount.toLocaleString("ar-EG")} /{" "}
                        {queueToUse.length.toLocaleString("ar-EG")}
                      </span>
                    </div>
                    <div
                      aria-label={`تقدّم السلسلة ${seriesPct}%`}
                      className="mt-2 h-[2.5px] w-full rounded-full bg-[#E3DED5] overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full bg-[#7A4254] transition-all duration-700 ease-out"
                        style={{ width: `${seriesPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* In-Page Heirloom Audio Player Module */}
              <div className="mt-8 p-5 sm:p-6 rounded-[14px] bg-[#F5F1E9]/85 border border-[#DDD6C8]">
                <div className="flex items-center gap-3 mb-4" dir="ltr">
                  <span className="text-[11.5px] font-mono text-[#69665D] w-11 text-right">
                    {formatDuration(activeCurrentTime)}
                  </span>
                  <div className="relative flex-1 flex items-center">
                    <input
                      type="range"
                      min={0}
                      max={activeDuration || 100}
                      step={1}
                      value={Math.min(activeCurrentTime, activeDuration || 100)}
                      onChange={(e) => {
                        if (!isCurrent) playLesson(lesson, queueToUse);
                        seek(Number(e.target.value));
                      }}
                      aria-label="شريط تقديم وتأخير الدرس"
                      className="audio-range w-full"
                      style={{
                        background: `linear-gradient(to right, #7A4254 ${progressPct}%, #E2DDD3 ${progressPct}%)`,
                        height: "5px",
                        borderRadius: "999px",
                      }}
                    />
                  </div>
                  <span className="text-[11.5px] font-mono text-[#69665D] w-11 text-left">
                    {formatDuration(activeDuration)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div dir="ltr" className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCurrent) playLesson(lesson, queueToUse);
                        skipBy(-15);
                      }}
                      title="تراجع 15 ثانية"
                      className="min-h-[42px] px-3 py-2 rounded-full border border-[#D5D1C7] bg-[#FAF7F1] text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-medium shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="font-mono">-15</span>
                    </button>

                    <button
                      type="button"
                      dir="rtl"
                      onClick={handlePrimaryPlay}
                      className="min-h-[46px] inline-flex items-center justify-center gap-2.5 px-5 sm:px-7 py-2.5 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[13.5px] sm:text-[14.5px] font-medium ring-1 ring-[#C799A3]/80 ring-offset-4 ring-offset-[#F5F1E9] hover:ring-[#7A4254] shadow-[0_8px_22px_rgba(122,66,84,0.16)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isThisPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-current shrink-0" />
                          <span>إيقاف مؤقت</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current mr-[-2px] shrink-0" />
                          <span>{isCurrent ? "استئناف الاستماع" : "استمعي للدرس الآن"}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isCurrent) playLesson(lesson, queueToUse);
                        skipBy(15);
                      }}
                      title="تقديم 15 ثانية"
                      className="min-h-[42px] px-3 py-2 rounded-full border border-[#D5D1C7] bg-[#FAF7F1] text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-medium shrink-0"
                    >
                      <span className="font-mono">+15</span>
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Secondary Actions: Complete, Download MP3, Share */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLessonCompleted(lesson.id)}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${progressMap[lesson.id]?.completed
                        ? "border-[#B9C5B1] bg-[#E5EAE0] text-[#45523F]"
                        : "border-[#D5D1C7] bg-[#FAF7F1] text-[#55614E] hover:border-[#55614E]"
                        }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {progressMap[lesson.id]?.completed ? "تم الاستماع ✓" : "تحديد كمكتمل"}
                      </span>
                    </button>

                    {lesson.audioUrl && (
                      <a
                        href={lesson.audioUrl}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D5D1C7] bg-[#FAF7F1] hover:border-[#7A4254] text-[13px] font-medium text-[#7A4254] transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>تحميل MP3</span>
                      </a>
                    )}

                    <ShareMenu
                      title={lesson.title}
                      path={`/lessons/${lesson.id}`}
                      label="مشاركة"
                      variant="button"
                      align="left"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Description, Lecture Notes & Mind Maps */}
            {(lesson.description || lesson.notes || mindMaps.length > 0) && (
              <div className="px-6 sm:px-10 lg:px-12 py-8 sm:py-10 space-y-9">
                {lesson.description && (
                  <div>
                    <h2 className="font-ed-display font-medium text-[24px] text-[#6E3B4C] mb-2.5">
                      نبذة عن الدرس
                    </h2>
                    <p className="text-[#2E2D28] leading-[1.95] whitespace-pre-line text-[15.5px] sm:text-[16.5px]">
                      {lesson.description}
                    </p>
                  </div>
                )}

                {lesson.notes && (
                  <div className="rounded-[14px] bg-[#F5F1E9]/80 border border-[#E2DDD2] p-6 sm:p-8">
                    <h2 className="font-ed-display font-medium text-[24px] text-[#6E3B4C] mb-3.5 flex items-center gap-2.5">
                      <BookOpen className="w-5 h-5 text-[#55614E]" />
                      <span>محاور وفوائد الدرس</span>
                    </h2>
                    <div className="text-[15.5px] sm:text-[16.5px] text-[#2E2D28] leading-[2.0] whitespace-pre-line">
                      {lesson.notes}
                    </div>
                  </div>
                )}

                {mindMaps.length > 0 && (
                  <section className="pt-2">
                    <div className="flex flex-wrap items-end justify-between gap-3 mb-5 pb-4 border-b border-[#E5E0D5]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#E5EAE0] border border-[#CBD3C4] text-[#55614E] flex items-center justify-center shrink-0">
                          <ImageIcon className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <h2 className="font-ed-display font-medium text-[24px] sm:text-[28px] text-[#6E3B4C] leading-tight">
                            الخرائط الذهنية
                          </h2>
                          <p className="text-[13px] text-[#57554D] mt-0.5">
                            اضغطي على أي خريطة لتكبيرها وقراءتها بوضوح أو تحميلها
                          </p>
                        </div>
                      </div>

                      <span className="text-[13px] font-medium text-[#55614E]">
                        {mindMaps.length === 1
                          ? "خريطة واحدة"
                          : `${mindMaps.length.toLocaleString("ar-EG")} خرائط ذهنية`}
                      </span>
                    </div>

                    <div
                      className={
                        mindMaps.length === 1
                          ? "max-w-3xl mx-auto"
                          : "grid grid-cols-1 sm:grid-cols-2 gap-5"
                      }
                    >
                      {mindMaps.map((item, idx) => {
                        const caption =
                          item.title?.trim() ||
                          (mindMaps.length === 1
                            ? "الخريطة الذهنية للدرس"
                            : `خريطة ذهنية ${(idx + 1).toLocaleString("ar-EG")} من ${mindMaps.length.toLocaleString("ar-EG")}`);
                        return (
                          <div
                            key={`${item.url}-${idx}`}
                            className="group rounded-[14px] border border-[#DCD6C9] bg-[#FAF7F1] overflow-hidden hover:border-[#C799A3] transition-colors flex flex-col"
                          >
                            <button
                              type="button"
                              data-cursor="zoom"
                              onClick={() => setLightboxIndex(idx)}
                              className="relative block w-full overflow-hidden bg-[#F5F1E9]/60 cursor-zoom-in focus:outline-none"
                            >
                              <img
                                src={item.url}
                                alt={`${caption} — ${lesson.title}`}
                                className={`w-full object-contain transition-transform duration-300 group-hover:scale-[1.02] ${mindMaps.length === 1 ? "max-h-[34rem]" : "h-64 sm:h-72"
                                  }`}
                              />
                              <div className="absolute inset-0 bg-[#2E2D28]/0 group-hover:bg-[#2E2D28]/15 transition-colors flex items-center justify-center">
                                <span className="ed-mindmap-hover-pill opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF7F1]/95 text-[#7A4254] text-xs font-medium shadow-sm">
                                  <ZoomIn className="w-4 h-4" />
                                  <span>تكبير الخريطة</span>
                                </span>
                              </div>
                            </button>

                            <div className="px-4 py-3.5 border-t border-[#E6E1D7] flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[14px] font-medium text-[#2E2D28] leading-snug">
                                {caption}
                              </span>
                              <div className="flex items-center gap-4 text-[13px] shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setLightboxIndex(idx)}
                                  className="inline-flex items-center gap-1 text-[#55614E] hover:text-[#7A4254] font-medium cursor-pointer"
                                >
                                  <ZoomIn className="w-3.5 h-3.5" />
                                  <span>تكبير</span>
                                </button>
                                <a
                                  href={item.url}
                                  download
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[#7A4254] hover:text-[#5E2F3F] font-medium"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>تحميل</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </article>

        {/* Full-Screen Lightbox Viewer */}
        {lightboxIndex !== null && mindMaps[lightboxIndex] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="عرض الخريطة الذهنية بالحجم الكامل"
            className="fixed inset-0 z-[9999] bg-[#221F1C]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            <div className="w-full max-w-5xl flex items-center justify-between gap-3 mb-4 text-[#FAF7F1]">
              <div className="min-w-0">
                <div className="font-ed-serif text-base sm:text-lg font-medium truncate">
                  {mindMaps[lightboxIndex].title?.trim() || `الخرائط الذهنية — ${lesson.title}`}
                </div>
                <div className="text-xs text-[#DFD8CC] truncate">
                  {mindMaps[lightboxIndex].title?.trim() ? lesson.title : "الخرائط الذهنية"}
                  {mindMaps.length > 1 && (
                    <span className="mr-2">
                      ({lightboxIndex + 1} / {mindMaps.length})
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={mindMaps[lightboxIndex].url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل الصورة</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="إغلاق"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative w-full max-w-5xl flex-1 flex items-center justify-center min-h-0">
              {mindMaps.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + mindMaps.length) % mindMaps.length)
                  }
                  aria-label="الخريطة السابقة"
                  className="absolute right-2 z-10 p-3 rounded-full bg-white/20 hover:bg-white/35 text-white cursor-pointer backdrop-blur-xs"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}

              <img
                src={mindMaps[lightboxIndex].url}
                alt={
                  mindMaps[lightboxIndex].title?.trim() ||
                  `الخريطة الذهنية ${lightboxIndex + 1}`
                }
                className="max-h-[82vh] max-w-full rounded-lg bg-[#FAF7F1] object-contain shadow-2xl"
              />

              {mindMaps.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % mindMaps.length)}
                  aria-label="الخريطة التالية"
                  className="absolute left-2 z-10 p-3 rounded-full bg-white/20 hover:bg-white/35 text-white cursor-pointer backdrop-blur-xs"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Previous & Next Lesson Navigation */}
        {(prevLesson || nextLesson) && (
          <section
            className={`mt-8 grid grid-cols-1 gap-4 ${queueToUse.length >= 3 || (prevLesson && nextLesson)
              ? "sm:grid-cols-2"
              : "sm:grid-cols-1"
              }`}
          >
            {prevLesson ? (
              <Link
                href={`/lessons/${prevLesson.id}`}
                className="group rounded-[16px] px-5 py-4 bg-[#FAF7F1]/90 border border-[#D8D0C2] hover:border-[#C799A3] transition-colors flex items-center gap-4"
              >
                <span className="w-10 h-10 rounded-full border border-[#D5D1C7] bg-[#F5F1E9] text-[#55614E] group-hover:border-[#7A4254] group-hover:text-[#7A4254] flex items-center justify-center shrink-0 transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1 text-right">
                  <div className="flex items-center gap-2 text-[12px] text-[#55614E] font-medium">
                    <span>الدرس السابق</span>
                    {prevLesson.durationSeconds > 0 && (
                      <>
                        <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                        <span className="text-[#69665D] font-normal">
                          {formatDuration(prevLesson.durationSeconds)}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-0.5 font-ed-serif text-[18px] font-medium text-[#2E2D28] group-hover:text-[#7A4254] truncate transition-colors">
                    {prevLesson.title}
                  </div>
                </div>
              </Link>
            ) : queueToUse.length >= 3 ? (
              <div className="rounded-[16px] px-5 py-4 border border-dashed border-[#D8D0C2] bg-[#FAF7F1]/45 text-[13px] text-[#69665D] flex items-center justify-center">
                هذا هو الدرس الأول في هذه المجموعة
              </div>
            ) : null}

            {nextLesson ? (
              <Link
                href={`/lessons/${nextLesson.id}`}
                className="group rounded-[16px] px-5 py-4 bg-[#FAF7F1]/90 border border-[#D8D0C2] hover:border-[#C799A3] transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1 text-right">
                  <div className="flex items-center gap-2 text-[12px] text-[#55614E] font-medium">
                    <span>الدرس التالي</span>
                    {nextLesson.durationSeconds > 0 && (
                      <>
                        <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                        <span className="text-[#69665D] font-normal">
                          {formatDuration(nextLesson.durationSeconds)}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-0.5 font-ed-serif text-[18px] font-medium text-[#2E2D28] group-hover:text-[#7A4254] truncate transition-colors">
                    {nextLesson.title}
                  </div>
                </div>
                <span className="w-10 h-10 rounded-full border border-[#D5D1C7] bg-[#F5F1E9] text-[#55614E] group-hover:border-[#7A4254] group-hover:text-[#7A4254] flex items-center justify-center shrink-0 transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </span>
              </Link>
            ) : queueToUse.length >= 3 ? (
              <div className="rounded-[16px] px-5 py-4 border border-dashed border-[#D8D0C2] bg-[#FAF7F1]/45 text-[13px] text-[#69665D] flex items-center justify-center">
                وصلتِ إلى آخر درس مسجل في هذه المجموعة
              </div>
            ) : null}
          </section>
        )}

        {/* Related / Remaining Series Lessons */}
        {otherRelatedLessons.length > 0 && (
          <section className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-ed-display font-medium text-[26px] sm:text-[34px] text-[#6E3B4C] leading-[1.2]">
                  {series
                    ? `بقية دروس سلسلة «${series.title}»`
                    : "دروس ومحاضرات أخرى مرتبطة بالموضوع"}
                </h2>
                <p className="mt-1.5 text-[14.5px] text-[#57554D]">
                  {series
                    ? "تابعي بقية السلسلة بالترتيب"
                    : "استمعي إلى دروس أخرى في نفس الباب العلمي"}
                </p>
              </div>

              {series && (
                <Link
                  href={`/series/${series.id}`}
                  className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[#7A4254] hover:text-[#5E2F3F] transition-colors"
                >
                  <span>عرض فهرس السلسلة كاملة</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </Link>
              )}
            </div>

            <div className="divide-y divide-[#DCD7CC] border-y border-[#DCD7CC]">
              {otherRelatedLessons.map((item, idx) => (
                <EditorialLessonRow
                  key={item.id}
                  lesson={item}
                  series={series}
                  queue={relatedLessons}
                  indexNumber={item.episodeNumber ?? idx + 1}
                  showDate
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
