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
import { BotanicalLessonRow } from "./botanical/BotanicalLessonRow";
import { SeriesJourney } from "./botanical/Ornaments";
import { formatDuration } from "@/lib/format";
import { ShareMenu } from "./ShareMenu";

const ar = (n: number) => n.toLocaleString("ar-EG");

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

  const seriesSegments = useMemo(
    () =>
      queueToUse.slice(0, 60).map((l) => ({
        id: l.id,
        title: l.title,
        done: progressMap[l.id]?.completed ? 1 : 0,
        total: 1,
      })),
    [queueToUse, progressMap]
  );

  return (
    <main className="flex-1">
      {/* Blush-Cotton Header Band with Printed Double-Ruled Lesson Plate */}
      <section className="bh-inner-hero">
        <div className="bh-wrap">
          <div className="bh-crumb">
            <nav aria-label="مسار الدرس" className="bh-crumb__nav">
              <Link href="/">
                <ArrowRight className="w-4 h-4" />
                <span>المنصة الرئيسية</span>
              </Link>
              {series && (
                <>
                  <ChevronLeft className="w-3.5 h-3.5 text-[#8c3a50]/70" />
                  <Link href={`/series/${series.id}`}>سلسلة: {series.title}</Link>
                </>
              )}
            </nav>
          </div>

          <article className="bh-plate">
            {/* Lesson Header */}
            <div className="bh-plate__meta">
              {lesson.episodeNumber != null && (
                <span className="bh-plate__ongoing">الدرس رقم {ar(lesson.episodeNumber)}</span>
              )}
              <span>{lesson.category}</span>
              {series && (
                <Link href={`/series/${series.id}`} className="hover:text-[#8c3a50] underline-offset-4 hover:underline">
                  تابع لسلسلة «{series.title}»
                </Link>
              )}
            </div>

            <h1
              className="mt-2 text-3xl sm:text-5xl font-bold text-[#1e2a22] leading-snug"
              style={{ fontFamily: '"Markazi Text", "Amiri", Georgia, serif' }}
            >
              {lesson.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[#4c5a4d]">
              <span className="font-medium text-[#3b5442]">
                {sheikhName.startsWith("الأستاذة") ? sheikhName : `الأستاذة ${sheikhName}`}
              </span>
              {lesson.durationSeconds > 0 && (
                <span className="inline-flex items-center gap-1.5 bh-num">
                  <Clock className="w-4 h-4 text-[#8c3a50]" />
                  {formatDuration(lesson.durationSeconds)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="w-4 h-4 text-[#3b5442]" />
                عدد مرات الاستماع: {ar(lesson.playsCount)}
              </span>
            </div>

            {/* In-Page Botanical Audio Player */}
            <div className="bh-inplayer">
              <div className="flex items-center gap-3 mb-3.5" dir="ltr">
                <span className="text-[11.5px] font-mono text-[#4c5a4d] w-11 text-right">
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
                      background: `linear-gradient(to right, #8c3a50 ${progressPct}%, #d8dfcc ${progressPct}%)`,
                      height: "5px",
                      borderRadius: "999px",
                    }}
                  />
                </div>
                <span className="text-[11.5px] font-mono text-[#4c5a4d] w-11 text-left">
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
                    className="bh-player__iconbtn px-2.5 text-xs font-mono"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>-15</span>
                  </button>

                  <button
                    type="button"
                    dir="rtl"
                    onClick={handlePrimaryPlay}
                    className="bh-btn bh-btn--primary bh-btn--sm"
                  >
                    {isThisPlaying ? (
                      <>
                        <Pause className="w-4 h-4 fill-current" />
                        <span>إيقاف مؤقت</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>{isCurrent ? "استئناف الاستماع" : "استمع للدرس الآن"}</span>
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
                    className="bh-player__iconbtn px-2.5 text-xs font-mono"
                  >
                    <span>+15</span>
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleLessonCompleted(lesson.id)}
                    aria-pressed={Boolean(progressMap[lesson.id]?.completed)}
                    className="bh-tool"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{progressMap[lesson.id]?.completed ? "استمعتُ إليه" : "تم الاستماع"}</span>
                  </button>

                  {lesson.audioUrl && (
                    <a
                      href={lesson.audioUrl}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="bh-tool"
                    >
                      <Download className="w-4 h-4" />
                      <span>تحميل MP3</span>
                    </a>
                  )}

                  <ShareMenu
                    title={lesson.title}
                    path={`/lessons/${lesson.id}`}
                    label="مشاركة"
                    align="left"
                    triggerClassName="bh-tool"
                  />
                </div>
              </div>
            </div>

            {/* Series Journey Progress Map (when part of a series) */}
            {series && queueToUse.length > 1 && (
              <div className="bh-plate__progress">
                <SeriesJourney
                  segments={seriesSegments}
                  completed={queueToUse.filter((l) => progressMap[l.id]?.completed).length}
                  total={queueToUse.length}
                />
              </div>
            )}

            {/* Description, Notes & Mind Maps */}
            {(lesson.description || lesson.notes || mindMaps.length > 0) && (
              <div className="mt-8 pt-7 border-t border-[#b4bea6] space-y-7">
                {lesson.description && (
                  <div>
                    <h2
                      className="text-2xl font-bold text-[#3b5442] mb-2"
                      style={{ fontFamily: '"Markazi Text", serif' }}
                    >
                      نبذة عن الدرس
                    </h2>
                    <p
                      className="text-[#1e2a22] leading-relaxed whitespace-pre-line text-lg"
                      style={{ fontFamily: '"Markazi Text", serif' }}
                    >
                      {lesson.description}
                    </p>
                  </div>
                )}

                {lesson.notes && (
                  <div className="bh-notebox">
                    <h2
                      className="text-2xl font-bold text-[#3b5442] mb-3 flex items-center gap-2"
                      style={{ fontFamily: '"Markazi Text", serif' }}
                    >
                      <BookOpen className="w-5 h-5 text-[#8c3a50]" />
                      <span>محاور وفوائد الدرس</span>
                    </h2>
                    <div
                      className="text-lg text-[#1e2a22] leading-loose whitespace-pre-line"
                      style={{ fontFamily: '"Markazi Text", serif' }}
                    >
                      {lesson.notes}
                    </div>
                  </div>
                )}

                {mindMaps.length > 0 && (
                  <section>
                    <div className="flex flex-wrap items-end justify-between gap-3 mb-4 pb-3 border-b border-[#b4bea6]">
                      <div className="flex items-center gap-2.5">
                        <ImageIcon className="w-5 h-5 text-[#3b5442]" />
                        <div>
                          <h2
                            className="text-2xl font-bold text-[#1e2a22]"
                            style={{ fontFamily: '"Markazi Text", serif' }}
                          >
                            الخرائط الذهنية
                          </h2>
                          <p className="text-xs text-[#4c5a4d]">
                            اضغط على أي خريطة لتكبيرها وقراءتها بوضوح أو تحميلها
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#3b5442]">
                        {mindMaps.length === 1
                          ? "خريطة واحدة"
                          : `${ar(mindMaps.length)} خرائط ذهنية`}
                      </span>
                    </div>

                    <div
                      className={
                        mindMaps.length === 1
                          ? "max-w-3xl mx-auto"
                          : "grid grid-cols-1 sm:grid-cols-2 gap-4"
                      }
                    >
                      {mindMaps.map((item, idx) => {
                        const caption =
                          item.title?.trim() ||
                          (mindMaps.length === 1
                            ? "الخريطة الذهنية للدرس"
                            : `خريطة ذهنية ${ar(idx + 1)} من ${ar(mindMaps.length)}`);
                        return (
                          <div
                            key={`${item.url}-${idx}`}
                            className="group border border-[#b4bea6] bg-[#f4efe4] overflow-hidden hover:border-[#8c3a50] transition-colors flex flex-col"
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxIndex(idx)}
                              className="relative block w-full overflow-hidden bg-[#e8ecdf]/45 cursor-zoom-in focus:outline-none"
                            >
                              <img
                                src={item.url}
                                alt={`${caption} — ${lesson.title}`}
                                className={`w-full object-contain transition-transform duration-300 group-hover:scale-[1.02] ${
                                  mindMaps.length === 1 ? "max-h-[34rem]" : "h-64 sm:h-72"
                                }`}
                              />
                              <div className="absolute inset-0 bg-[#1e2a22]/0 group-hover:bg-[#1e2a22]/15 transition-colors flex items-center justify-center">
                                <span className="opacity-0 group-hover:opacity-100 transition-opacity bh-btn bh-btn--quiet bh-btn--sm">
                                  <ZoomIn className="w-4 h-4" />
                                  <span>تكبير الخريطة</span>
                                </span>
                              </div>
                            </button>

                            <div className="px-4 py-3 border-t border-[#b4bea6] flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#1e2a22]">{caption}</span>
                              <div className="flex items-center gap-3 text-xs shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setLightboxIndex(idx)}
                                  className="inline-flex items-center gap-1 text-[#3b5442] hover:text-[#8c3a50] font-semibold cursor-pointer"
                                >
                                  <ZoomIn className="w-3.5 h-3.5" />
                                  <span>تكبير</span>
                                </button>
                                <a
                                  href={item.url}
                                  download
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[#8c3a50] hover:underline font-semibold"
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
          </article>

          {/* Prev & Next Lesson Navigation */}
          {(prevLesson || nextLesson) && (
            <div
              className={`bh-prevnext ${
                queueToUse.length >= 3 || (prevLesson && nextLesson) ? "bh-prevnext--2" : ""
              }`}
            >
              {prevLesson ? (
                <Link href={`/lessons/${prevLesson.id}`} className="bh-prevnext__card group">
                  <span className="bh-menu-btn shrink-0">
                    <ChevronRight className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1 text-right">
                    <div className="text-xs font-semibold text-[#8c3a50]">الدرس السابق</div>
                    <div
                      className="text-xl font-bold text-[#1e2a22] group-hover:text-[#8c3a50] truncate"
                      style={{ fontFamily: '"Markazi Text", serif' }}
                    >
                      {prevLesson.title}
                    </div>
                  </div>
                </Link>
              ) : queueToUse.length >= 3 ? (
                <div className="bh-prevnext__card bh-prevnext__card--empty">
                  هذا هو الدرس الأول في هذه المجموعة
                </div>
              ) : null}

              {nextLesson ? (
                <Link
                  href={`/lessons/${nextLesson.id}`}
                  className="bh-prevnext__card justify-between group"
                >
                  <div className="min-w-0 flex-1 text-right">
                    <div className="text-xs font-semibold text-[#8c3a50]">الدرس التالي</div>
                    <div
                      className="text-xl font-bold text-[#1e2a22] group-hover:text-[#8c3a50] truncate"
                      style={{ fontFamily: '"Markazi Text", serif' }}
                    >
                      {nextLesson.title}
                    </div>
                  </div>
                  <span className="bh-menu-btn shrink-0">
                    <ChevronLeft className="w-5 h-5" />
                  </span>
                </Link>
              ) : queueToUse.length >= 3 ? (
                <div className="bh-prevnext__card bh-prevnext__card--empty">
                  وصلت إلى آخر درس مسجل في هذه المجموعة
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Viewer */}
      {lightboxIndex !== null && mindMaps[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="عرض الخريطة الذهنية بالحجم الكامل"
          className="fixed inset-0 z-[9999] bg-[#1e2a22]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="w-full max-w-5xl flex items-center justify-between gap-3 mb-4 text-[#f4efe4]">
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold truncate">
                {mindMaps[lightboxIndex].title?.trim() || `الخرائط الذهنية — ${lesson.title}`}
              </div>
              <div className="text-xs text-[#d8dfcc] truncate">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[3px] bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>تحميل الصورة</span>
              </a>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="إغلاق"
                className="p-2 rounded-[3px] bg-white/15 hover:bg-white/25 text-white cursor-pointer"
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
                className="absolute right-2 z-10 p-3 rounded-full bg-white/20 hover:bg-white/35 text-white cursor-pointer"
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
              className="max-h-[82vh] max-w-full bg-[#f4efe4] object-contain shadow-2xl"
            />

            {mindMaps.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % mindMaps.length)}
                aria-label="الخريطة التالية"
                className="absolute left-2 z-10 p-3 rounded-full bg-white/20 hover:bg-white/35 text-white cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Remaining Series Lessons Register */}
      {otherRelatedLessons.length > 0 && (
        <section className="bh-section bh-lessons-band">
          <div className="bh-wrap">
            <div className="bh-head">
              <div>
                <h2 className="bh-h2">
                  {series
                    ? `بقية دروس سلسلة «${series.title}»`
                    : "دروس ومحاضرات أخرى مرتبطة بالموضوع"}
                </h2>
                <p className="bh-sub">
                  {series
                    ? "تابع بقية السلسلة بالترتيب"
                    : "استمع إلى دروس أخرى في نفس الباب العلمي"}
                </p>
              </div>

              {series && (
                <Link href={`/series/${series.id}`} className="bh-link">
                  <span>عرض فهرس السلسلة كاملة</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              )}
            </div>

            <ul className="bh-register">
              {otherRelatedLessons.map((item) => (
                <BotanicalLessonRow
                  key={item.id}
                  lesson={item}
                  series={series}
                  queue={relatedLessons}
                  showDate
                />
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
