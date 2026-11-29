"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderOpen,
  Headphones,
  Play,
  Search,
  X,
} from "lucide-react";
import type { DatabasePayload, Series } from "@/lib/types";
import { useAudioPlayer } from "@/components/AudioPlayerContext";
import { formatTotalDurationArabic } from "@/lib/format";
import { arabicMatchesFields } from "@/lib/arabic";
import {
  getDescendantSeriesIds,
  getDirectChildSeries,
  getRecursiveSeriesStats,
  getSeriesPathLabel,
} from "@/lib/seriesTree";
import { handleSmartNavScroll } from "@/components/Navbar";
import { EditorialLessonRow } from "./EditorialLessonRow";

/**
 * Minimal Circular Progress Ring (Heirloom Stationery Hairline — Zero SaaS Gloss)
 */
function QuietProgressRing({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(safeTotal, Math.max(0, completed));
  const pct = safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;
  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="inline-flex items-center gap-4">
      <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
        <svg width={64} height={64} viewBox="0 0 64 64" className="-rotate-90">
          <circle cx="32" cy="32" r="30.5" fill="none" stroke="#C5CABD" strokeWidth="0.75" strokeDasharray="2 3" />
          <circle cx="32" cy="32" r={r} fill="none" stroke="#D1D6C9" strokeWidth="2.5" />
          <circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            stroke={pct >= 100 ? "#55614E" : "#7A4254"}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className="absolute font-ed-serif text-[15px] font-semibold text-[#2E2D28]">
          {pct.toLocaleString("ar-EG")}٪
        </span>
      </div>
      <div className="text-right">
        <div className="text-[12px] text-[#55614E] font-medium">تقدّم استماعكِ</div>
        <div className="font-ed-serif text-[17.5px] font-semibold text-[#2E2D28]">
          {safeCompleted.toLocaleString("ar-EG")} من {safeTotal.toLocaleString("ar-EG")} درساً
        </div>
      </div>
    </div>
  );
}

export function EditorialHomeClient({ data }: { data: DatabasePayload }) {
  const { playLesson, progressMap } = useAudioPlayer();

  const [searchQuery, setSearchQuery] = useState("");
  const [lessonTab, setLessonTab] = useState<"all" | "single">("all");
  const [lessonsPage, setLessonsPage] = useState(1);
  const LESSONS_PER_PAGE = 5;

  useEffect(() => {
    setLessonsPage(1);
  }, [searchQuery, lessonTab]);

  const seriesMap = useMemo(() => {
    const m = new Map<string, Series>();
    data.series.forEach((s) => m.set(s.id, s));
    return m;
  }, [data.series]);

  const getCompletedForSeries = (seriesId: string) => {
    const ids = getDescendantSeriesIds(data.series, seriesId);
    return data.lessons.filter(
      (l) => l.seriesId && ids.has(l.seriesId) && progressMap[l.id]?.completed
    ).length;
  };

  const singleLessonsCount = useMemo(
    () => data.lessons.filter((l) => !l.seriesId).length,
    [data.lessons]
  );

  const filteredSeries = useMemo(() => {
    const isSearching = Boolean(searchQuery.trim());
    return data.series.filter((s) => {
      const hasValidParent = Boolean(s.parentId && seriesMap.has(s.parentId));
      if (!isSearching && hasValidParent) return false;
      if (!isSearching) return true;

      const fullPath = getSeriesPathLabel(data.series, s.id);
      return arabicMatchesFields(
        [s.title, s.description, s.category, fullPath],
        searchQuery
      );
    });
  }, [data.series, searchQuery, seriesMap]);

  const flagshipSeries = useMemo(() => {
    if (searchQuery.trim()) return null;
    if (filteredSeries.length === 0) return null;
    const withChildren = filteredSeries.find(
      (s) => getDirectChildSeries(data.series, s.id).length > 0
    );
    return withChildren || (filteredSeries.length === 1 ? filteredSeries[0] : null);
  }, [filteredSeries, data.series, searchQuery]);

  const secondarySeries = useMemo(() => {
    if (!flagshipSeries) return filteredSeries;
    return filteredSeries.filter((s) => s.id !== flagshipSeries.id);
  }, [filteredSeries, flagshipSeries]);

  const filteredLessons = useMemo(() => {
    const isSearching = Boolean(searchQuery.trim());
    const matched = data.lessons.filter((l) => {
      if (lessonTab === "single" && l.seriesId !== null) return false;
      if (!isSearching) return true;

      const seriesPath = l.seriesId ? getSeriesPathLabel(data.series, l.seriesId) : "";
      return arabicMatchesFields(
        [l.title, l.description, l.notes, l.category, seriesPath],
        searchQuery
      );
    });
    return isSearching ? matched : matched.slice(0, 15);
  }, [data.lessons, data.series, lessonTab, searchQuery]);

  const instantSearchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return null;

    const matchedSeries = data.series.filter((s) => {
      const fullPath = getSeriesPathLabel(data.series, s.id);
      return arabicMatchesFields([s.title, s.description, s.category, fullPath], q);
    });

    const matchedLessons = data.lessons.filter((l) => {
      const seriesPath = l.seriesId ? getSeriesPathLabel(data.series, l.seriesId) : "";
      return arabicMatchesFields(
        [l.title, l.description, l.notes, l.category, seriesPath],
        q
      );
    });

    return {
      series: matchedSeries,
      lessons: matchedLessons,
      total: matchedSeries.length + matchedLessons.length,
    };
  }, [data.series, data.lessons, searchQuery]);

  const latestLesson = data.lessons[0] || null;

  const totalLessonsPages = Math.max(1, Math.ceil(filteredLessons.length / LESSONS_PER_PAGE));
  const currentLessonsPage = Math.min(lessonsPage, totalLessonsPages);
  const pageStartIdx = (currentLessonsPage - 1) * LESSONS_PER_PAGE;
  const paginatedLessons = filteredLessons.slice(pageStartIdx, pageStartIdx + LESSONS_PER_PAGE);

  const goToLessonsPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalLessonsPages, nextPage));
    setLessonsPage(clamped);
    const el = document.getElementById("lessons");
    if (el) {
      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height || 100;
      const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  return (
    <main className="editorial-paper-canvas flex-1">
      {/* =================================================================== */}
      {/* 1. ASYMMETRIC EDITORIAL PAPER HERO (Creator Era × Букетная Mood)    */}
      {/* Fallback note: Maison Fleur muted-sage stationery band hero tokens  */}
      {/* are already defined in editorial-home.css if ever requested.        */}
      {/* =================================================================== */}
      <section
        id="hero"
        aria-labelledby="editorial-hero-title"
        className="relative overflow-hidden scroll-mt-28"
      >
        {/* Whisper-quiet vintage olive botanical ink etching emerging from upper-left margin */}
        <img
          src="/images/editorial/botanical-etching-sprig.webp"
          alt=""
          aria-hidden="true"
          width={380}
          height={380}
          style={{ transform: "scaleX(-1)" }}
          className="botanical-paper-blend hidden lg:block absolute top-0 left-0 w-[300px] xl:w-[350px] opacity-[0.22]"
        />

        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 pt-7 sm:pt-10 lg:pt-12 pb-12 sm:pb-16 relative z-10">
          {/* Quiet Editorial Corner Folio Markers (Creator Era poise) */}
          <div className="flex items-center justify-between text-[12px] sm:text-[13px] text-[#55614E] tracking-wide mb-4 sm:mb-6">
            <span>منصة الأستاذة فاطمة حجازي</span>
            <span aria-hidden="true" className="hidden sm:block flex-1 mx-6 h-[1px] bg-[#DDD8CE]" />
            <span>في رحابِ القرآنِ الكريم</span>
          </div>

          {/* MONUMENTAL SCULPTURAL ARABIC DISPLAY TITLE (TS Kairouan Light/Regular) */}
          <div className="ed-reveal text-center sm:text-right">
            <h1
              id="editorial-hero-title"
              className="font-ed-serif font-light text-[#6E3B4C] leading-[1.12] tracking-normal"
              style={{ fontSize: "clamp(3.35rem, 8.2vw, 6.75rem)" }}
            >
              أَنزَلَهُ بِعِلْمِهِ
            </h1>
          </div>

          {/* ASYMMETRIC 12-COLUMN EDITORIAL SPLIT ON OPEN PAPER */}
          <div className="mt-6 sm:mt-8 lg:mt-9 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* RIGHT 7 COLUMNS: Ustadha Fatima's Opening Quote (Amiri literary vocalization), Signature & Immediate Actions */}
            <div className="lg:col-span-7 ed-reveal ed-reveal-1 lg:pt-2">
              <blockquote className="text-right">
                <p className="font-ed-quote text-[22px] sm:text-[25px] lg:text-[27px] font-normal text-[#2E2D28] leading-[2.02]">
                  «ما طابت الحياةُ إلا بالعيش{" "}
                  <span className="text-[#7A4254] font-bold">في رحابِ القرآن</span>،
                  ولا استقامت الخطى إلا بالسعي لأجلِه في كلّ ميدان؛ ففي قُربِه{" "}
                  <span className="text-[#55614E] font-bold">
                    سكينةٌ تُرمِّمُ شتاتَ الروح
                  </span>
                  ، وفي صُحبتِه أنسٌ يَشفي الجروح. هنا نُصاحب الآيةَ تأمُّلاً
                  وعملاً، ليبقى أثرُها في القلبِ حيّاً لا يزول»
                </p>

                <footer className="mt-4 flex items-center justify-end">
                  <cite className="not-italic font-ed-script text-[24px] sm:text-[27px] text-[#7A4254]">
                    — الأستاذة فاطمة حجازي
                  </cite>
                </footer>
              </blockquote>

              {/* Primary Listening & Browsing Controls (Calm, Obvious, ≥50px Tall) */}
              <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3.5">
                {latestLesson && (
                  <button
                    type="button"
                    onClick={() => playLesson(latestLesson, data.lessons)}
                    className="min-h-[52px] inline-flex items-center justify-center gap-3 px-7 py-3 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[15.5px] font-medium transition-all cursor-pointer shadow-[0_6px_20px_rgba(122,66,84,0.18)]"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#FAF7F1]/18 inline-flex items-center justify-center shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current mr-[-1px]" />
                    </span>
                    <span>استمعي لأحدث درس</span>
                  </button>
                )}

                <a
                  href="/#series"
                  onClick={(e) => handleSmartNavScroll(e, "/#series")}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full border border-[#55614E]/65 text-[#3F4939] hover:bg-[#55614E] hover:text-[#FAF7F1] text-[15.5px] font-medium transition-all"
                >
                  <span>تصفحي السور والسلاسل</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* LEFT 5 COLUMNS: Graceful Double-Arched Botanical Cartouche & Sacred Verse (Rises asymmetrically into left space on desktop) */}
            <div className="lg:col-span-5 ed-reveal ed-reveal-2 relative flex flex-col items-center lg:-mt-20">
              <div className="relative w-full max-w-[400px] pt-2 pb-10 px-9 sm:px-11 rounded-[175px] border border-[#C9C1B2]/80 bg-gradient-to-b from-[#EAECE4]/65 via-[#FAF7F1]/75 to-[#FAF7F1]/40 text-center shadow-[inset_0_0_0_6px_rgba(245,241,233,0.7),inset_0_0_0_7px_rgba(179,157,123,0.28)]">
                {/* Heirloom Dusty-Rose & Sage Botanical Watercolor Stem breaking the upper curve organically */}
                <img
                  src="/images/editorial/botanical-watercolor-stem.webp"
                  alt=""
                  aria-hidden="true"
                  width={150}
                  height={282}
                  className="botanical-paper-blend mx-auto -mt-8 w-[124px] sm:w-[136px] h-auto mb-3 opacity-95"
                />

                {/* Sacred Vocalized Quranic Verse (Amiri Quran) with generous inner oval breathing room */}
                <p className="font-ed-quran text-[17.5px] sm:text-[19px] text-[#2E2D28] leading-[2.15]">
                  «لَّـٰكِنِ ٱللَّهُ يَشْهَدُ بِمَآ أَنزَلَ إِلَيْكَ ۖ أَنزَلَهُۥ بِعِلْمِهِۦ»
                </p>

                <div className="mt-3 inline-flex items-center gap-2.5 text-[13px] text-[#55614E] font-medium">
                  <span aria-hidden="true" className="w-5 h-[1px] bg-[#B39D7B]" />
                  <span>سورة النساء · ١٦٦</span>
                  <span aria-hidden="true" className="w-5 h-[1px] bg-[#B39D7B]" />
                </div>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* AIRY EDITORIAL SEARCH BAR & QUIET COLOPHON COUNTS               */}
          {/* =============================================================== */}
          <div className="mt-9 sm:mt-11 pt-6 border-t border-[#DCD7CC]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Prominent, Unmistakable Modern Stationery Search Input */}
              <div className="lg:col-span-8 relative">
                <label htmlFor="editorial-library-search" className="sr-only">
                  البحث في المكتبة الصوتية
                </label>
                <div className="relative flex items-center rounded-full bg-[#FAF7F1] border border-[#CCC7BB] focus-within:border-[#7A4254] focus-within:ring-2 focus-within:ring-[#7A4254]/15 transition-all">
                  <div className="pr-5 pl-2.5 text-[#7A4254] shrink-0">
                    <Search className="w-5 h-5" />
                  </div>
                  <input
                    id="editorial-library-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setSearchQuery("");
                    }}
                    placeholder="ابحثي عن درس، سورة، أو سلسلة علمية..."
                    className="w-full min-h-[54px] py-3 pr-1 pl-12 bg-transparent text-[15.5px] text-[#2E2D28] placeholder:text-[#7A776E] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute left-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full hover:bg-[#EFE2E5] text-[#7A4254] transition-colors cursor-pointer"
                      aria-label="مسح البحث"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Live Instant Search Results Drawer */}
                {instantSearchResults && (
                  <div className="mt-3 rounded-2xl border border-[#CFCAC0] bg-[#FAF7F1] shadow-[0_18px_42px_rgba(46,45,40,0.1)] overflow-hidden text-right">
                    <div className="px-5 py-3 bg-[#EFECE4] border-b border-[#DCD7CC] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span className="text-[#2E2D28]">
                        نتائج البحث عن «
                        <strong className="text-[#7A4254]">{searchQuery.trim()}</strong>»:{" "}
                        <strong className="text-[#55614E]">
                          {instantSearchResults.series.length}
                        </strong>{" "}
                        سلسلة/سورة و{" "}
                        <strong className="text-[#7A4254]">
                          {instantSearchResults.lessons.length}
                        </strong>{" "}
                        درس
                      </span>
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="min-h-[34px] px-2.5 text-[#7A4254] hover:text-[#5E2F3F] font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>مسح البحث</span>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {instantSearchResults.total === 0 ? (
                      <div className="p-8 text-center text-[15px] text-[#57554D]">
                        لم يتم العثور على نتائج مطابقة لـ «{searchQuery.trim()}». جرّبي البحث
                        باسم السورة أو كلمة أخرى.
                      </div>
                    ) : (
                      <div className="max-h-[24rem] overflow-y-auto divide-y divide-[#E6E2D8]">
                        {instantSearchResults.series.length > 0 && (
                          <div className="p-4">
                            <div className="text-[12px] font-semibold text-[#55614E] mb-2.5 flex items-center gap-1.5">
                              <FolderOpen className="w-3.5 h-3.5" />
                              <span>
                                السلاسل والسور المطابقة ({instantSearchResults.series.length})
                              </span>
                            </div>
                            <div className="divide-y divide-[#ECE8DF]">
                              {instantSearchResults.series.slice(0, 6).map((s) => {
                                const st = getRecursiveSeriesStats(
                                  data.series,
                                  data.lessons,
                                  s.id
                                );
                                const parentPath = s.parentId
                                  ? getSeriesPathLabel(data.series, s.parentId)
                                  : null;
                                return (
                                  <Link
                                    key={s.id}
                                    href={`/series/${s.id}`}
                                    className="group min-h-[48px] flex items-center justify-between gap-2 py-2.5 px-2 hover:bg-[#F3EFE6] transition-colors"
                                  >
                                    <div className="min-w-0">
                                      {parentPath && (
                                        <div className="text-[11.5px] text-[#55614E] truncate">
                                          {parentPath}
                                        </div>
                                      )}
                                      <div className="font-ed-serif text-[18px] font-semibold text-[#2E2D28] group-hover:text-[#7A4254] truncate">
                                        {s.title}
                                      </div>
                                    </div>
                                    <div className="shrink-0 flex items-center gap-2 text-[13px] text-[#55614E]">
                                      <span>{st.totalLessonsCount} درس</span>
                                      <ArrowLeft className="w-3.5 h-3.5 text-[#7A4254]" />
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {instantSearchResults.lessons.length > 0 && (
                          <div className="p-4">
                            <div className="text-[12px] font-semibold text-[#7A4254] mb-2.5 flex items-center gap-1.5">
                              <Headphones className="w-3.5 h-3.5" />
                              <span>
                                الدروس والمحاضرات المطابقة ({instantSearchResults.lessons.length})
                              </span>
                            </div>
                            <div className="divide-y divide-[#ECE8DF]">
                              {instantSearchResults.lessons.slice(0, 12).map((lesson) => {
                                const pathLabel = lesson.seriesId
                                  ? getSeriesPathLabel(data.series, lesson.seriesId)
                                  : "درس مفرد";
                                return (
                                  <div
                                    key={lesson.id}
                                    className="flex items-center justify-between gap-3 py-2.5 px-2 hover:bg-[#F3EFE6] transition-colors"
                                  >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          playLesson(lesson, instantSearchResults.lessons)
                                        }
                                        aria-label={`تشغيل ${lesson.title}`}
                                        className="w-9 h-9 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] flex items-center justify-center shrink-0 cursor-pointer"
                                      >
                                        <Play className="w-3.5 h-3.5 fill-current mr-[-1px]" />
                                      </button>
                                      <div className="min-w-0 flex-1">
                                        <Link
                                          href={`/lessons/${lesson.id}`}
                                          className="block font-ed-serif font-semibold text-[17px] text-[#2E2D28] hover:text-[#7A4254] truncate"
                                        >
                                          {lesson.title}
                                        </Link>
                                        <div className="text-[12px] text-[#55614E] truncate">
                                          {pathLabel}
                                        </div>
                                      </div>
                                    </div>

                                    <Link
                                      href={`/lessons/${lesson.id}`}
                                      className="shrink-0 min-h-[36px] inline-flex items-center px-3.5 rounded-full border border-[#D5D1C7] text-[12.5px] font-medium text-[#7A4254] hover:bg-[#7A4254] hover:text-[#FAF7F1] hover:border-[#7A4254] transition-colors"
                                    >
                                      فتح
                                    </Link>
                                  </div>
                                );
                              })}
                            </div>

                            {instantSearchResults.lessons.length > 12 && (
                              <div className="mt-3 text-center">
                                <a
                                  href="#lessons"
                                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#7A4254] hover:underline"
                                >
                                  <span>
                                    عرض جميع الدروس المطابقة (
                                    {instantSearchResults.lessons.length}) بالأسفل
                                  </span>
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quiet Editorial Colophon Statistics (Consistent, Single-Line Whitespace-Nowrap) */}
              <div className="lg:col-span-4 flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2 text-[14.5px] text-[#57554D]">
                <div className="inline-flex items-baseline gap-2 whitespace-nowrap">
                  <span className="font-ed-serif text-[27px] font-light text-[#7A4254] leading-none">
                    {data.series.length.toLocaleString("ar-EG")}
                  </span>
                  <span>سلسلة وسورة</span>
                </div>
                <span aria-hidden="true" className="text-[#B39D7B]">
                  ·
                </span>
                <div className="inline-flex items-baseline gap-2 whitespace-nowrap">
                  <span className="font-ed-serif text-[27px] font-light text-[#55614E] leading-none">
                    {data.lessons.length.toLocaleString("ar-EG")}
                  </span>
                  <span>درساً صوتياً</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. SECTION I — السلاسل العلمية وفهرس السور (Soft Botanical Sage Band) */}
      {/* Un-boxed Asymmetric Editorial Composition — Zero Repetitive Cards   */}
      {/* =================================================================== */}
      <section
        id="series"
        aria-labelledby="series-section-heading"
        className="editorial-sage-band relative overflow-hidden border-y border-[#CFD4C8] scroll-mt-24"
      >
        {/* Subtle monochrome olive etching resting quietly at bottom-right edge */}
        <img
          src="/images/editorial/botanical-etching-sprig.webp"
          alt=""
          aria-hidden="true"
          width={320}
          height={320}
          style={{ transform: "scaleY(-1)" }}
          className="botanical-paper-blend hidden xl:block absolute bottom-0 right-0 w-[260px] opacity-[0.16]"
        />

        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 relative z-10">
          {filteredSeries.length === 0 ? (
            <div className="py-12 text-center text-[15px] text-[#57554D]">
              لا توجد سلاسل مطابقة لخيار البحث المحدد.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* RIGHT 5 COLUMNS: Chapter Heading & Flagship «في رحاب القرآن» Editorial Feature */}
              <div className="lg:col-span-5">
                <div className="text-[12.5px] font-medium text-[#55614E] tracking-wide mb-2">
                  خزانة الشروحات المنهجية
                </div>
                <h2
                  id="series-section-heading"
                  className="font-ed-serif text-[36px] sm:text-[44px] font-normal text-[#2E2D28] leading-[1.2]"
                >
                  السلاسل العلمية والمنهجية
                </h2>

                {flagshipSeries &&
                  (() => {
                    const recStats = getRecursiveSeriesStats(
                      data.series,
                      data.lessons,
                      flagshipSeries.id
                    );
                    const directChildren = getDirectChildSeries(data.series, flagshipSeries.id);

                    return (
                      <div className="mt-7 pt-7 border-t border-[#C4CABD]">
                        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#55614E] mb-2">
                          <span>{flagshipSeries.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#7A4254]">
                            {flagshipSeries.status === "completed"
                              ? "سلسلة مكتملة"
                              : "سلسلة مستمرة ومحدثة"}
                          </span>
                        </div>

                        <h3 className="font-ed-serif text-[30px] sm:text-[34px] font-semibold text-[#7A4254] leading-snug">
                          {flagshipSeries.title}
                        </h3>

                        <p className="mt-3 text-[16px] text-[#4E4C45] leading-[1.9]">
                          {flagshipSeries.description ||
                            "شروحات وتدبرات منهجية مرتّبة حسب السور القرآنية للأستاذة فاطمة حجازي، للاستماع الهادئ والمتابعة اليومية."}
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[#3F4939] font-medium">
                          {directChildren.length > 0 && (
                            <span>
                              {directChildren.length.toLocaleString("ar-EG")} سورة وقائمة فرعية
                            </span>
                          )}
                          <span aria-hidden="true" className="text-[#95A188]">
                            ·
                          </span>
                          <span>
                            {recStats.totalLessonsCount.toLocaleString("ar-EG")} درساً مسجلاً
                          </span>
                        </div>

                        {recStats.totalLessonsCount > 0 && (
                          <div className="mt-6">
                            <QuietProgressRing
                              completed={getCompletedForSeries(flagshipSeries.id)}
                              total={recStats.totalLessonsCount}
                            />
                          </div>
                        )}

                        <div className="mt-7">
                          <Link
                            href={`/series/${flagshipSeries.id}`}
                            className="min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-2.5 rounded-full bg-[#55614E] hover:bg-[#3F4939] text-[#FAF7F1] text-[15px] font-medium transition-colors"
                          >
                            <span>
                              {directChildren.length > 0
                                ? `استعراض جميع السور (${directChildren.length})`
                                : "فتح السلسلة"}
                            </span>
                            <ArrowLeft className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    );
                  })()}
              </div>

              {/* LEFT 7 COLUMNS: Un-boxed Literary Surah Index (Clean Hairline List — Zero Boxes!) */}
              <div className="lg:col-span-7">
                {(() => {
                  const activeRoot =
                    flagshipSeries ||
                    data.series.find(
                      (s) => !s.parentId && getDirectChildSeries(data.series, s.id).length > 0
                    ) ||
                    null;
                  const directChildren = activeRoot
                    ? getDirectChildSeries(data.series, activeRoot.id)
                    : [];
                  const quickSurahs = directChildren.slice(0, 6);

                  return (
                    <>
                      {quickSurahs.length > 0 && !searchQuery.trim() && (
                        <div>
                          <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[#C4CABD]">
                            <h3 className="font-ed-serif text-[23px] sm:text-[26px] font-medium text-[#2E2D28]">
                              فهرس التصفّح المباشر للسور
                            </h3>
                            {activeRoot && directChildren.length > quickSurahs.length && (
                              <Link
                                href={`/series/${activeRoot.id}`}
                                className="min-h-[38px] inline-flex items-center gap-1.5 text-[14px] font-medium text-[#7A4254] hover:text-[#5E2F3F] underline decoration-[#C799A3] underline-offset-4"
                              >
                                <span>كل السور ({directChildren.length})</span>
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </Link>
                            )}
                          </div>

                          <div className="divide-y divide-[#C7CDC0]">
                            {quickSurahs.map((child, idx) => {
                              const childStats = getRecursiveSeriesStats(
                                data.series,
                                data.lessons,
                                child.id
                              );
                              const childCompleted = getCompletedForSeries(child.id);

                              return (
                                <Link
                                  key={child.id}
                                  href={`/series/${child.id}`}
                                  className="group min-h-[76px] py-4 px-2 sm:px-3 hover:bg-[#FAF7F1]/55 transition-colors flex items-center justify-between gap-4"
                                >
                                  <div className="flex items-baseline gap-4 sm:gap-5 min-w-0">
                                    <span className="font-ed-serif text-[16px] text-[#8E8778] shrink-0 w-7">
                                      {(idx + 1).toLocaleString("ar-EG", { minimumIntegerDigits: 2 })}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="font-ed-serif text-[22px] sm:text-[25px] font-medium text-[#2E2D28] group-hover:text-[#7A4254] transition-colors truncate">
                                        {child.title}
                                      </div>
                                      {childCompleted > 0 && (
                                        <div className="text-[12.5px] text-[#55614E] mt-0.5">
                                          أتممتِ {childCompleted.toLocaleString("ar-EG")} من{" "}
                                          {childStats.totalLessonsCount.toLocaleString("ar-EG")}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="shrink-0 flex items-center gap-4 text-[14px] text-[#57554D]">
                                    <span className="font-medium group-hover:text-[#2E2D28]">
                                      {childStats.totalLessonsCount.toLocaleString("ar-EG")}{" "}
                                      {childStats.totalLessonsCount === 1 ? "درس" : "دروس"}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className="text-[#7A4254] transition-transform group-hover:-translate-x-1"
                                    >
                                      ←
                                    </span>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>

                          {activeRoot && directChildren.length > quickSurahs.length && (
                            <div className="mt-6">
                              <Link
                                href={`/series/${activeRoot.id}`}
                                className="min-h-[44px] inline-flex items-center gap-2 text-[15px] font-medium text-[#7A4254] hover:text-[#5E2F3F] underline decoration-[#C799A3] underline-offset-8"
                              >
                                <span>
                                  استعراض بقية السور (
                                  {directChildren.length - quickSurahs.length} سورة أخرى)
                                </span>
                                <ArrowLeft className="w-4 h-4" />
                              </Link>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Secondary Root Series or Active Search Matches */}
                      {secondarySeries.length > 0 && (
                        <div className={quickSurahs.length > 0 && !searchQuery.trim() ? "mt-10 pt-8 border-t border-[#C4CABD]" : ""}>
                          {flagshipSeries && (
                            <h3 className="font-ed-serif text-[21px] font-medium text-[#55614E] mb-3">
                              سلاسل وقوائم علمية أخرى
                            </h3>
                          )}
                          <div className="divide-y divide-[#C7CDC0] border-y border-[#C7CDC0]">
                            {secondarySeries.map((series) => {
                              const recStats = getRecursiveSeriesStats(
                                data.series,
                                data.lessons,
                                series.id
                              );
                              const directChildren = getDirectChildSeries(
                                data.series,
                                series.id
                              );
                              const isNestedMatch = Boolean(
                                series.parentId && seriesMap.has(series.parentId)
                              );

                              return (
                                <Link
                                  key={series.id}
                                  href={`/series/${series.id}`}
                                  className="group block py-4 px-2 hover:bg-[#FAF7F1]/55 transition-colors"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                      {isNestedMatch && (
                                        <div className="text-[12px] text-[#55614E] truncate">
                                          {getSeriesPathLabel(
                                            data.series,
                                            series.parentId ?? null
                                          )}
                                        </div>
                                      )}
                                      <div className="text-[12.5px] text-[#69665D]">
                                        <span className="text-[#7A4254] font-medium">
                                          {series.category}
                                        </span>{" "}
                                        · {series.status === "completed" ? "مكتملة" : "مستمرة"}
                                      </div>
                                      <div className="font-ed-serif text-[22px] font-semibold text-[#2E2D28] group-hover:text-[#7A4254] mt-0.5">
                                        {series.title}
                                      </div>
                                      {series.description && (
                                        <p className="text-[14px] text-[#57554D] line-clamp-2 mt-1">
                                          {series.description}
                                        </p>
                                      )}
                                      {directChildren.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2 text-[12px] text-[#55614E]">
                                          {directChildren.slice(0, 3).map((child) => (
                                            <span
                                              key={child.id}
                                              className="px-2.5 py-0.5 rounded-full bg-[#FAF7F1]/80 border border-[#C7CDC0]"
                                            >
                                              {child.title}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    <div className="shrink-0 text-left flex flex-col items-end gap-1 text-[13.5px] text-[#57554D]">
                                      <span className="font-medium text-[#2E2D28]">
                                        {recStats.totalLessonsCount.toLocaleString("ar-EG")}{" "}
                                        {recStats.totalLessonsCount === 1 ? "درس" : "دروس"}
                                      </span>
                                      {recStats.totalSeconds > 0 && (
                                        <span className="inline-flex items-center gap-1 text-[12px]">
                                          <Clock className="w-3 h-3 text-[#95A188]" />
                                          {formatTotalDurationArabic(recStats.totalSeconds)}
                                        </span>
                                      )}
                                      <span className="text-[#7A4254] font-medium mt-1">
                                        استعراض ←
                                      </span>
                                    </div>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. SECTION II — أحدث الدروس والمحاضرات الصوتية (Pure Daily Clarity)  */}
      {/* Clean Literary List Directly on Cotton Paper — Zero Clutter         */}
      {/* =================================================================== */}
      <section
        id="lessons"
        aria-labelledby="lessons-section-heading"
        className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 scroll-mt-24"
      >
        {/* Editorial Section Heading & Optional Filter Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-7 border-b border-[#DCD7CC]">
          <div>
            <div className="text-[12.5px] font-medium text-[#7A4254] tracking-wide mb-1.5">
              فهرس الاستماع اليومي
            </div>
            <h2
              id="lessons-section-heading"
              className="font-ed-serif text-[34px] sm:text-[42px] font-normal text-[#2E2D28] leading-[1.22]"
            >
              أحدث الدروس والمحاضرات الصوتية
            </h2>
            <p className="mt-2 text-[15.5px] text-[#57554D]">
              استمعي مباشرة بنقاء صوتي عالي، أو حمّلي الملفات بصيغة MP3 للاستماع دون إنترنت
            </p>
          </div>

          {singleLessonsCount > 0 && (
            <div className="inline-flex rounded-full border border-[#D4CFC4] bg-[#FAF7F1] p-1 self-start shrink-0">
              <button
                type="button"
                onClick={() => setLessonTab("all")}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                  lessonTab === "all"
                    ? "bg-[#7A4254] text-[#FAF7F1]"
                    : "text-[#57554D] hover:text-[#7A4254]"
                }`}
              >
                جميع الدروس ({data.lessons.length})
              </button>
              <button
                type="button"
                onClick={() => setLessonTab("single")}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                  lessonTab === "single"
                    ? "bg-[#7A4254] text-[#FAF7F1]"
                    : "text-[#57554D] hover:text-[#7A4254]"
                }`}
              >
                دروس مفردة ({singleLessonsCount})
              </button>
            </div>
          )}
        </div>

        {filteredLessons.length === 0 ? (
          <div className="py-16 text-center text-[15px] text-[#57554D] border-b border-[#DCD7CC]">
            لا توجد دروس مطابقة لمعايير البحث الحالية.
          </div>
        ) : (
          <>
            {/* Spacious, High-Contrast Literary Lesson List */}
            <div className="divide-y divide-[#DCD7CC] border-b border-[#DCD7CC]">
              {paginatedLessons.map((lesson, idx) => (
                <EditorialLessonRow
                  key={lesson.id}
                  lesson={lesson}
                  series={lesson.seriesId ? seriesMap.get(lesson.seriesId) : null}
                  queue={filteredLessons}
                  indexNumber={pageStartIdx + idx + 1}
                  showDate
                />
              ))}
            </div>

            {/* Simple, Calm Hairline Pagination */}
            {filteredLessons.length > LESSONS_PER_PAGE && (
              <nav
                aria-label="التنقل بين صفحات الدروس"
                className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="text-[14.5px] text-[#57554D]">
                  عرض{" "}
                  <strong className="text-[#7A4254] font-semibold">
                    {(pageStartIdx + 1).toLocaleString("ar-EG")} –{" "}
                    {Math.min(
                      pageStartIdx + LESSONS_PER_PAGE,
                      filteredLessons.length
                    ).toLocaleString("ar-EG")}
                  </strong>{" "}
                  من أصل{" "}
                  <strong className="text-[#55614E] font-semibold">
                    {filteredLessons.length.toLocaleString("ar-EG")}
                  </strong>{" "}
                  درساً
                  <span aria-hidden="true" className="mx-2 text-[#B39D7B]">
                    ·
                  </span>
                  <span>
                    صفحة <strong>{currentLessonsPage.toLocaleString("ar-EG")}</strong> من{" "}
                    <strong>{totalLessonsPages.toLocaleString("ar-EG")}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={currentLessonsPage <= 1}
                    onClick={() => goToLessonsPage(currentLessonsPage - 1)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-[#CCC7BB] bg-[#FAF7F1] text-[14px] font-medium text-[#2E2D28] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[#CCC7BB] disabled:hover:text-[#2E2D28]"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>السابق</span>
                  </button>

                  <button
                    type="button"
                    disabled={currentLessonsPage >= totalLessonsPages}
                    onClick={() => goToLessonsPage(currentLessonsPage + 1)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[14px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#7A4254]"
                  >
                    <span>التالي</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}
