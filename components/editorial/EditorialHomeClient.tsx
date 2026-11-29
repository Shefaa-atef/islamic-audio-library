"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Play } from "lucide-react";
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
import { CountUpArabic, ScrollReveal, useSubtleParallax } from "./EditorialMotion";

/**
 * Wide Open-Crown Botanical Arch Frame SVG
 * - Opens cleanly at the crown behind the watercolor rose so zero frame line touches the petals.
 * - Straight vertical sides through the lower text zone preserve full interior width so the
 *   Quranic ayah stays comfortably on ONE single line with generous left/right margins.
 */
function OpenCrownBotanicalFrame() {
  return (
    <svg
      viewBox="0 0 500 410"
      fill="none"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient
          id="editorial-arch-wash"
          x1="250"
          y1="56"
          x2="250"
          y2="396"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FAF7F1" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#FAF7F1" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#F5F1E9" stopOpacity="0.48" />
        </linearGradient>
      </defs>

      {/* Soft translucent heirloom ivory wash strictly under the rose */}
      <path
        d="M 164 62 C 74 78, 16 140, 16 216 L 16 324 C 16 368, 52 396, 100 396 L 400 396 C 448 396, 484 368, 484 324 L 484 216 C 484 140, 426 78, 336 62"
        fill="url(#editorial-arch-wash)"
      />

      {/* Outer hairline arch — ink-draws on load behind the rose */}
      <path
        d="M 162 62 C 72 78, 14 140, 14 216 L 14 324 C 14 369, 51 398, 100 398 L 400 398 C 449 398, 486 369, 486 324 L 486 216 C 486 140, 428 78, 338 62"
        stroke="#C5BDAE"
        strokeWidth="1.15"
        strokeLinecap="round"
        className="ed-arch-stroke-outer"
      />

      {/* Inner warm-taupe hairline */}
      <path
        d="M 168 71 C 82 86, 23 145, 23 216 L 23 322 C 23 362, 56 389, 102 389 L 398 389 C 444 389, 477 362, 477 322 L 477 216 C 477 145, 418 86, 332 71"
        stroke="#B39D7B"
        strokeWidth="0.65"
        strokeOpacity="0.52"
        strokeLinecap="round"
        className="ed-arch-stroke-inner"
      />

      {/* Delicate pearl terminals flanking the open crown */}
      <circle cx="162" cy="62" r="2" fill="#B39D7B" className="ed-arch-pearl" />
      <circle cx="338" cy="62" r="2" fill="#B39D7B" className="ed-arch-pearl" />
    </svg>
  );
}

interface EditorialHomeClientProps {
  data: DatabasePayload;
  searchQuery: string;
}

export function EditorialHomeClient({ data, searchQuery }: EditorialHomeClientProps) {
  const { playLesson, progressMap } = useAudioPlayer();
  const heroEtchingRef = useSubtleParallax(-0.07);
  const roseEtchingRightRef = useSubtleParallax(0.06);
  const roseEtchingLeftRef = useSubtleParallax(-0.06);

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

  const latestLesson = data.lessons[0] || null;

  const totalLessonsPages = Math.max(1, Math.ceil(filteredLessons.length / LESSONS_PER_PAGE));
  const currentLessonsPage = Math.min(lessonsPage, totalLessonsPages);
  const pageStartIdx = (currentLessonsPage - 1) * LESSONS_PER_PAGE;
  const paginatedLessons = filteredLessons.slice(pageStartIdx, pageStartIdx + LESSONS_PER_PAGE);

  const showFeaturedSpotlight =
    !searchQuery.trim() && currentLessonsPage === 1 && paginatedLessons.length > 0;
  const spotlightLesson = showFeaturedSpotlight ? paginatedLessons[0] : null;
  const archiveLessons = showFeaturedSpotlight ? paginatedLessons.slice(1) : paginatedLessons;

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
      {/* 1. FULL-VIEWPORT SERENE EDITORIAL HERO                              */}
      {/* Fills the entire opening screen so the interlude waits below fold   */}
      {/* =================================================================== */}
      <section
        id="hero"
        aria-labelledby="editorial-hero-title"
        className="relative overflow-hidden scroll-mt-28 min-h-[calc(100svh-100px)] lg:min-h-[calc(100svh-108px)] flex flex-col justify-center"
      >
        <img
          ref={heroEtchingRef}
          data-base-transform="scaleX(-1)"
          src="/images/editorial/botanical-etching-sprig.webp"
          alt=""
          aria-hidden="true"
          width={360}
          height={360}
          style={{ transform: "scaleX(-1)" }}
          className="botanical-paper-blend hidden lg:block absolute top-0 left-0 w-[290px] xl:w-[340px] opacity-[0.17] will-change-transform"
        />

        <div className="w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-12 sm:py-16 lg:py-18 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 xl:gap-16 items-center">
            {/* RIGHT 6 COLUMNS: Thmanyah Display Title + Quote + Subtle Signature + Single Calm Play Action */}
            <div className="lg:col-span-6 ed-reveal">
              <h1
                id="editorial-hero-title"
                className="font-ed-display font-medium text-[#6E3B4C] leading-[1.2] tracking-normal text-center lg:text-right"
                style={{ fontSize: "clamp(3.15rem, 6.4vw, 5.5rem)" }}
              >
                أَنزَلَهُ بِعِلْمِهِ
              </h1>

              <blockquote className="mt-7 sm:mt-9 text-right max-w-[540px] mx-auto lg:mx-0">
                <p className="font-ed-quote text-[21px] sm:text-[24px] xl:text-[25px] font-normal text-[#2E2D28] leading-[2.05]">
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
                  <cite className="not-italic font-ed-script text-[16px] sm:text-[17.5px] text-[#7A4254]/85">
                    — الأستاذة فاطمة حجازي
                  </cite>
                </footer>
              </blockquote>

              {latestLesson && (
                <div className="mt-10 sm:mt-11 flex justify-center lg:justify-start">
                  <button
                    type="button"
                    onClick={() => playLesson(latestLesson, data.lessons)}
                    className="group min-h-[54px] inline-flex items-center gap-4 cursor-pointer text-right"
                  >
                    <span
                      data-cursor="listen"
                      className="w-[54px] h-[54px] rounded-full bg-[#7A4254] group-hover:bg-[#5E2F3F] text-[#FAF7F1] inline-flex items-center justify-center shrink-0 transition-all ring-1 ring-offset-4 ring-offset-[#F5F1E9] ring-[#C799A3]/85 group-hover:ring-[#7A4254]"
                    >
                      <Play className="w-[18px] h-[18px] fill-current mr-[-2px]" />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-ed-display text-[21px] font-medium text-[#2E2D28] group-hover:text-[#7A4254] transition-colors leading-tight">
                        استمعي لأحدث درس
                      </span>
                      <span className="text-[12.5px] text-[#69665D] mt-0.5">
                        تشغيل مباشر لأحدث تسجيل صوتي
                      </span>
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* LEFT 6 COLUMNS: Wide Open-Crown Botanical Arch (Strictly 1-Line Quranic Verse Safely Inside) */}
            <div className="lg:col-span-6 ed-reveal ed-reveal-1 flex justify-center">
              <div className="relative w-full max-w-[510px] aspect-[500/385] flex flex-col items-center justify-start pt-1 px-5 sm:px-9 text-center">
                <OpenCrownBotanicalFrame />

                <div className="relative z-10 flex flex-col items-center w-full">
                  <img
                    src="/images/editorial/botanical-watercolor-stem.webp"
                    alt=""
                    aria-hidden="true"
                    width={132}
                    height={248}
                    className="botanical-paper-blend ed-rose-bloom mx-auto w-[96px] sm:w-[122px] lg:w-[118px] xl:w-[130px] h-auto mb-3 sm:mb-4"
                  />

                  {/* Single unbroken Quranic verse line comfortably framed inside straight arch walls */}
                  <p className="font-ed-quran text-[12.5px] sm:text-[16.5px] lg:text-[16px] xl:text-[18.5px] text-[#2E2D28] leading-[1.9] whitespace-nowrap">
                    «لَّـٰكِنِ ٱللَّهُ يَشْهَدُ بِمَآ أَنزَلَ إِلَيْكَ ۖ أَنزَلَهُۥ بِعِلْمِهِۦ»
                  </p>

                  <div className="mt-2.5 sm:mt-3 inline-flex items-center gap-2.5 text-[12px] sm:text-[12.5px] text-[#55614E] font-medium">
                    <span aria-hidden="true" className="w-4 h-[1px] bg-[#B39D7B]" />
                    <span>سورة النساء · ١٦٦</span>
                    <span aria-hidden="true" className="w-4 h-[1px] bg-[#B39D7B]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Whisper-quiet bottom scroll hairline */}
        <div
          aria-hidden="true"
          className="hidden lg:flex justify-center pb-5 opacity-60 pointer-events-none"
        >
          <span className="block w-px h-8 bg-gradient-to-b from-transparent via-[#B39D7B] to-[#B39D7B]/20" />
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. DEDICATED BELOW-THE-FOLD EDITORIAL OVERVIEW — المكتبة الصوتية     */}
      {/* Soft Antique Dusty-Rose Cotton Band + Heirloom Double-Hairline Folio */}
      {/* =================================================================== */}
      <section
        aria-labelledby="library-overview-heading"
        className="editorial-rose-band relative overflow-hidden border-t border-[#DFD1D4]"
      >
        <img
          ref={roseEtchingRightRef}
          src="/images/editorial/botanical-etching-sprig.webp"
          alt=""
          aria-hidden="true"
          width={280}
          height={280}
          className="botanical-paper-blend hidden lg:block absolute top-0 right-0 w-[230px] opacity-[0.15] will-change-transform"
        />
        <img
          ref={roseEtchingLeftRef}
          data-base-transform="scale(-1, -1)"
          src="/images/editorial/botanical-etching-sprig.webp"
          alt=""
          aria-hidden="true"
          width={260}
          height={260}
          style={{ transform: "scale(-1, -1)" }}
          className="botanical-paper-blend hidden lg:block absolute bottom-0 left-0 w-[210px] opacity-[0.14] will-change-transform"
        />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-18 sm:py-24 lg:py-28 relative z-10">
          <ScrollReveal variant="folio">
            {/* Luminous Heirloom Double-Hairline Stationery Sheet */}
            <div className="relative rounded-[22px] bg-[#FAF7F1]/86 border border-[#D8C5C9] p-2.5 sm:p-3">
              {/* Concentric inset antique-gold hairline frame */}
              <div className="rounded-[14px] border border-[#C5AE87]/45 px-6 sm:px-10 lg:px-14 py-10 sm:py-13 lg:py-15">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  {/* Right 7 Columns: Proper Display Heading + Calm Editorial Copy + Handcrafted Berry Button */}
                  <div className="lg:col-span-7 text-center lg:text-right">
                    <ScrollReveal variant="unmask" delayMs={80}>
                      <h2
                        id="library-overview-heading"
                        className="font-ed-display font-normal text-[36px] sm:text-[44px] lg:text-[48px] text-[#6E3B4C] leading-[1.2]"
                      >
                        المكتبة الصوتية
                      </h2>
                    </ScrollReveal>

                    <ScrollReveal variant="fade" delayMs={160}>
                      <p className="mt-4 text-[16px] sm:text-[17.5px] text-[#525048] leading-[1.95] max-w-[44ch] mx-auto lg:mx-0">
                        مساحةٌ هادئة للتفسير والتدبّر، مرتّبةٌ حسب السور القرآنية والموضوعات العلمية
                        للمتابعة اليومية.
                      </p>

                      <div className="mt-8 sm:mt-9 flex justify-center lg:justify-start">
                        <a
                          href="/#series"
                          data-cursor="explore"
                          onClick={(e) => handleSmartNavScroll(e, "/#series")}
                          className="group min-h-[48px] inline-flex items-center gap-3.5 px-7 py-3 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[15px] font-medium transition-all ring-1 ring-[#C799A3]/80 ring-offset-4 ring-offset-[#FAF7F1] hover:ring-[#7A4254] shadow-[0_8px_22px_rgba(122,66,84,0.14)] hover:-translate-y-0.5 whitespace-nowrap"
                        >
                          <span>تصفحي السور والسلاسل</span>
                          <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
                        </a>
                      </div>
                    </ScrollReveal>
                  </div>

                  {/* Left 5 Columns: Twin Clean Blush-Rose & Botanical-Sage Arched Archival Medallions */}
                  <div className="lg:col-span-5 grid grid-cols-2 gap-4 sm:gap-5">
                    <ScrollReveal variant="arch" delayMs={180}>
                      {/* Blush-Rose Arched Medallion */}
                      <div className="relative h-full flex flex-col items-center justify-center text-center rounded-t-[84px] rounded-b-[14px] bg-[#F2E5E8]/85 border border-[#DEC7CC] px-4 pt-9 pb-7 sm:pt-11 sm:pb-8 transition-transform duration-500 hover:-translate-y-1">
                        <span className="font-ed-display font-normal text-[44px] sm:text-[52px] text-[#7A4254] leading-none">
                          <CountUpArabic value={data.series.length} />
                        </span>
                        <span className="mt-3 text-[13.5px] sm:text-[14.5px] font-medium text-[#52464A] leading-snug">
                          سلسلة وسورة قرآنية
                        </span>
                      </div>
                    </ScrollReveal>

                    <ScrollReveal variant="arch" delayMs={280}>
                      {/* Botanical-Sage Arched Medallion */}
                      <div className="relative h-full flex flex-col items-center justify-center text-center rounded-t-[84px] rounded-b-[14px] bg-[#E5EAE0]/85 border border-[#C9D2C2] px-4 pt-9 pb-7 sm:pt-11 sm:pb-8 transition-transform duration-500 hover:-translate-y-1">
                        <span className="font-ed-display font-normal text-[44px] sm:text-[52px] text-[#485541] leading-none">
                          <CountUpArabic value={data.lessons.length} />
                        </span>
                        <span className="mt-3 text-[13.5px] sm:text-[14.5px] font-medium text-[#444E40] leading-snug">
                          درساً ومحاضرة صوتية
                        </span>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. SECTION I — السلاسل العلمية                                       */}
      {/* ONE Unified Heirloom Stationery Design for Every Series             */}
      {/* =================================================================== */}
      <section
        id="series"
        aria-labelledby="series-section-heading"
        className="relative overflow-hidden border-t border-[#E4DFD4] scroll-mt-24"
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-20 sm:py-24 relative z-10">
          {/* Clean, Commanding Centered Editorial Chapter Title (Unmasks on Scroll) */}
          <ScrollReveal variant="unmask" className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <h2
              id="series-section-heading"
              className="font-ed-display font-medium text-[38px] sm:text-[48px] text-[#6E3B4C] leading-[1.2]"
            >
              السلاسل العلمية
            </h2>
            <p className="mt-3 text-[16px] sm:text-[17px] text-[#57554D] leading-relaxed">
              تفسيرٌ وتدبّرٌ منهجي مرتّب حسب السور القرآنية للاستماع والمتابعة اليومية
            </p>
          </ScrollReveal>

          {filteredSeries.length === 0 ? (
            <div className="py-14 text-center text-[15px] text-[#57554D]">
              لا توجد سلاسل مطابقة لخيار البحث المحدد.
            </div>
          ) : (
            <div className="space-y-8">
              {filteredSeries.map((series, sIdx) => {
                const recStats = getRecursiveSeriesStats(
                  data.series,
                  data.lessons,
                  series.id
                );
                const directChildren = getDirectChildSeries(data.series, series.id);
                const quickChildren = directChildren.slice(0, 6);
                const remainingChildrenCount = Math.max(
                  0,
                  directChildren.length - quickChildren.length
                );
                const completedCount = getCompletedForSeries(series.id);
                const pct =
                  recStats.totalLessonsCount > 0
                    ? Math.min(
                      100,
                      Math.round((completedCount / recStats.totalLessonsCount) * 100)
                    )
                    : 0;
                const isNestedMatch = Boolean(
                  series.parentId && seriesMap.has(series.parentId)
                );
                const isQuranSeries =
                  series.category.includes("تفسير") || series.category.includes("قرآن");

                return (
                  <ScrollReveal key={series.id} variant="folio" delayMs={Math.min(sIdx * 90, 240)}>
                    <div
                      className="relative rounded-[22px] bg-[#FAF7F1]/90 border border-[#D8D0C2] p-2.5 sm:p-3 transition-shadow duration-500 hover:shadow-[0_14px_38px_rgba(46,45,40,0.05)]"
                    >
                      <div className="rounded-[14px] border border-[#C5AE87]/45 overflow-hidden">
                        {/* Unified Pure Warm-Ivory Series Header (Zero Green Fill) */}
                        <div
                          className={`px-6 sm:px-10 lg:px-14 py-8 sm:py-10 ${quickChildren.length > 0 ? "border-b border-[#E5E0D5]" : ""
                            }`}
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
                            <div className="max-w-2xl">
                              <div className="text-[13px] font-medium text-[#55614E]">
                                {isNestedMatch
                                  ? getSeriesPathLabel(data.series, series.parentId ?? null)
                                  : series.category}
                                {directChildren.length > 0 && (
                                  <>
                                    {" "}
                                    · {directChildren.length.toLocaleString("ar-EG")}{" "}
                                    {isQuranSeries
                                      ? "سورة"
                                      : directChildren.length === 1
                                        ? "قائمة فرعية"
                                        : "قوائم فرعية"}
                                  </>
                                )}
                                {" "}· {recStats.totalLessonsCount.toLocaleString("ar-EG")}{" "}
                                {recStats.totalLessonsCount === 1 ? "درس" : "درساً"}
                                {directChildren.length === 0 && recStats.totalSeconds > 0 && (
                                  <> · {formatTotalDurationArabic(recStats.totalSeconds)}</>
                                )}
                              </div>

                              <h3 className="mt-2 font-ed-display font-normal text-[32px] sm:text-[40px] text-[#6E3B4C] leading-[1.2]">
                                <Link
                                  href={`/series/${series.id}`}
                                  className="hover:text-[#5E2F3F] transition-colors"
                                >
                                  {series.title}
                                </Link>
                              </h3>

                              {series.description && (
                                <p className="mt-2.5 text-[15.5px] text-[#525048] leading-[1.85]">
                                  {series.description}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-5 shrink-0">
                              {recStats.totalLessonsCount > 0 && (
                                <div className="w-full sm:w-[220px] lg:w-[240px]">
                                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                                    <span className="text-[#57554D]">
                                      {completedCount > 0
                                        ? "تقدّمكِ في السلسلة"
                                        : "رحلتكِ مع السلسلة"}
                                    </span>
                                    <span className="font-medium text-[#7A4254]">
                                      {completedCount.toLocaleString("ar-EG")} /{" "}
                                      {recStats.totalLessonsCount.toLocaleString("ar-EG")}{" "}
                                      {recStats.totalLessonsCount === 1 ? "درس" : "درساً"}
                                    </span>
                                  </div>
                                  <div
                                    aria-label={`تقدّم الاستماع ${pct}%`}
                                    className="mt-2 h-[2.5px] w-full rounded-full bg-[#E3DED5] overflow-hidden"
                                  >
                                    <div
                                      className="h-full rounded-full bg-[#7A4254] transition-all duration-700 ease-out"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              <Link
                                href={`/series/${series.id}`}
                                data-cursor="explore"
                                className="group min-h-[46px] inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[14.5px] font-medium transition-all ring-1 ring-[#C799A3]/75 ring-offset-4 ring-offset-[#FAF7F1] hover:ring-[#7A4254] hover:-translate-y-0.5 whitespace-nowrap"
                              >
                                <span>
                                  {directChildren.length > 0 && isQuranSeries
                                    ? `تصفحي جميع السور (${directChildren.length.toLocaleString("ar-EG")})`
                                    : "تصفحي السلسلة"}
                                </span>
                                <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
                              </Link>
                            </div>
                          </div>
                        </div>

                        {/* Optional Sub-Series / Surahs Ledger (Automatically Shown for Any Series with Children) */}
                        {quickChildren.length > 0 && (
                          <div className="px-6 sm:px-10 lg:px-14 py-7 sm:py-9">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14">
                              {quickChildren.map((child, idx) => {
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
                                    data-cursor="explore"
                                    className="group flex items-center justify-between gap-4 py-4.5 border-b border-[#E5E0D5] hover:bg-[#F3E8EA]/45 px-2.5 -mx-2.5 transition-colors duration-200"
                                  >
                                    <div className="flex items-baseline gap-4 min-w-0">
                                      <span className="font-ed-display text-[15px] text-[#9A8A72] w-6 shrink-0">
                                        {(idx + 1).toLocaleString("ar-EG", {
                                          minimumIntegerDigits: 2,
                                        })}
                                      </span>
                                      <span className="font-ed-display font-normal text-[22px] sm:text-[24px] text-[#2E2D28] group-hover:text-[#7A4254] transition-colors leading-snug truncate">
                                        {child.title}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-3.5 shrink-0">
                                      {childCompleted > 0 && (
                                        <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] text-[#55614E]">
                                          <span
                                            aria-hidden="true"
                                            className="w-1.5 h-1.5 rounded-full bg-[#55614E]"
                                          />
                                          <span>
                                            أتممتِ {childCompleted.toLocaleString("ar-EG")}
                                          </span>
                                        </span>
                                      )}

                                      <span className="text-[13.5px] font-medium text-[#55614E] whitespace-nowrap">
                                        {childStats.totalLessonsCount.toLocaleString("ar-EG")}{" "}
                                        {childStats.totalLessonsCount === 1 ? "درس" : "دروس"}
                                      </span>

                                      <ArrowLeft
                                        aria-hidden="true"
                                        className="w-4 h-4 text-[#7A4254]/50 group-hover:text-[#7A4254] group-hover:-translate-x-1 transition-all duration-200"
                                      />
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>

                            {remainingChildrenCount > 0 && (
                              <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#57554D]">
                                <span>
                                  و{remainingChildrenCount.toLocaleString("ar-EG")}{" "}
                                  {isQuranSeries ? "سورة أخرى" : "قوائم أخرى"} في سلسلة{" "}
                                  {series.title}
                                </span>
                                <Link
                                  href={`/series/${series.id}`}
                                  className="group inline-flex items-center gap-2 text-[#7A4254] hover:text-[#5E2F3F] font-medium transition-colors"
                                >
                                  <span>
                                    عرض الفهرس الكامل (
                                    {directChildren.length.toLocaleString("ar-EG")})
                                  </span>
                                  <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                                </Link>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. SECTION II — أحدث الدروس (Featured Spotlight + Calm Archive)      */}
      {/* =================================================================== */}
      <section
        id="lessons"
        aria-labelledby="lessons-section-heading"
        className="relative overflow-hidden border-t border-[#E4DFD4] scroll-mt-24"
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-20 sm:py-26 relative z-10">
          {/* Clean, Commanding Centered Chapter Title (Unmasks on Scroll) */}
          <ScrollReveal variant="unmask" className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <h2
              id="lessons-section-heading"
              className="font-ed-display font-medium text-[36px] sm:text-[46px] text-[#6E3B4C] leading-[1.2]"
            >
              أحدث الدروس والمحاضرات الصوتية
            </h2>
            <p className="mt-3 text-[16px] sm:text-[17px] text-[#57554D] leading-relaxed">
              استمعي مباشرة بنقاء صوتي عالي، أو حمّلي الملفات بصيغة MP3 للاستماع دون إنترنت
            </p>

            {singleLessonsCount > 0 && (
              <div className="mt-6 inline-flex rounded-full border border-[#D4CFC4] bg-[#FAF7F1] p-1">
                <button
                  type="button"
                  onClick={() => setLessonTab("all")}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${lessonTab === "all"
                    ? "bg-[#7A4254] text-[#FAF7F1]"
                    : "text-[#57554D] hover:text-[#7A4254]"
                    }`}
                >
                  جميع الدروس ({data.lessons.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLessonTab("single")}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${lessonTab === "single"
                    ? "bg-[#7A4254] text-[#FAF7F1]"
                    : "text-[#57554D] hover:text-[#7A4254]"
                    }`}
                >
                  دروس مفردة ({singleLessonsCount})
                </button>
              </div>
            )}
          </ScrollReveal>

          {filteredLessons.length === 0 ? (
            <div className="py-16 text-center text-[15px] text-[#57554D] border-b border-[#DCD7CC]">
              لا توجد دروس مطابقة لمعايير البحث الحالية.
            </div>
          ) : (
            <div className="mt-8">
              {spotlightLesson && (
                <ScrollReveal variant="folio" className="mb-8">
                  <EditorialLessonRow
                    lesson={spotlightLesson}
                    series={
                      spotlightLesson.seriesId
                        ? seriesMap.get(spotlightLesson.seriesId)
                        : null
                    }
                    queue={filteredLessons}
                    showDate
                    featured
                  />
                </ScrollReveal>
              )}

              {archiveLessons.length > 0 && (
                <div className="divide-y divide-[#DCD7CC] border-y border-[#DCD7CC]">
                  {archiveLessons.map((lesson, idx) => (
                    <ScrollReveal key={lesson.id} variant="ledger" delayMs={idx * 65}>
                      <EditorialLessonRow
                        lesson={lesson}
                        series={lesson.seriesId ? seriesMap.get(lesson.seriesId) : null}
                        queue={filteredLessons}
                        indexNumber={pageStartIdx + (showFeaturedSpotlight ? idx + 2 : idx + 1)}
                        showDate
                      />
                    </ScrollReveal>
                  ))}
                </div>
              )}

              {filteredLessons.length > LESSONS_PER_PAGE && (
                <nav
                  aria-label="التنقل بين صفحات الدروس"
                  className="mt-9 flex flex-col sm:flex-row items-center justify-between gap-4"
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

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={currentLessonsPage <= 1}
                      onClick={() => goToLessonsPage(currentLessonsPage - 1)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-[#CCC7BB] bg-[#FAF7F1] text-[14px] font-medium text-[#2E2D28] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span>السابق</span>
                    </button>

                    <button
                      type="button"
                      disabled={currentLessonsPage >= totalLessonsPages}
                      onClick={() => goToLessonsPage(currentLessonsPage + 1)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[14px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>التالي</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
