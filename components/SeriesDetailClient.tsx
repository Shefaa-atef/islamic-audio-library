"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  Search,
  X,
} from "lucide-react";
import type { Lesson, Series } from "@/lib/types";
import { useAudioPlayer } from "./AudioPlayerContext";
import { BotanicalLessonRow } from "./botanical/BotanicalLessonRow";
import { SeriesJourney } from "./botanical/Ornaments";
import { ShareMenu } from "./ShareMenu";
import { formatTotalDurationArabic } from "@/lib/format";
import { arabicMatchesFields } from "@/lib/arabic";
import {
  getDescendantSeriesIds,
  getDirectChildSeries,
  getRecursiveSeriesStats,
  getSeriesAncestors,
} from "@/lib/seriesTree";

const ar = (n: number) => n.toLocaleString("ar-EG");
const lessonsWord = (n: number) =>
  n === 1 ? "درس" : n === 2 ? "درسان" : n <= 10 ? "دروس" : "درساً";

export function SeriesDetailClient({
  series,
  lessons,
  allSeries = [],
  allLessons = [],
}: {
  series: Series;
  lessons: Lesson[];
  allSeries?: Series[];
  allLessons?: Lesson[];
  sheikhName: string;
}) {
  const { playLesson, progressMap } = useAudioPlayer();
  const [lessonsPage, setLessonsPage] = useState(1);
  const [childFilter, setChildFilter] = useState("");
  const LESSONS_PER_PAGE = 5;

  const getCompletedCountForSeries = (targetSeriesId: string, fallbackLessons: Lesson[]) => {
    if (allSeries.length > 0 && allLessons.length > 0) {
      const ids = getDescendantSeriesIds(allSeries, targetSeriesId);
      return allLessons.filter(
        (l) => l.seriesId && ids.has(l.seriesId) && progressMap[l.id]?.completed
      ).length;
    }
    return fallbackLessons.filter((l) => progressMap[l.id]?.completed).length;
  };

  const seriesCompletedCount = getCompletedCountForSeries(series.id, lessons);

  useEffect(() => {
    setLessonsPage(1);
    setChildFilter("");
  }, [series.id]);

  const totalLessonsPages = Math.max(1, Math.ceil(lessons.length / LESSONS_PER_PAGE));
  const currentLessonsPage = Math.min(lessonsPage, totalLessonsPages);
  const pageStartIdx = (currentLessonsPage - 1) * LESSONS_PER_PAGE;
  const paginatedLessons = lessons.slice(pageStartIdx, pageStartIdx + LESSONS_PER_PAGE);

  const goToLessonsPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalLessonsPages, nextPage));
    setLessonsPage(clamped);
    const el = document.getElementById("series-lessons");
    if (el) {
      const headerHeight = document.querySelector("header")?.getBoundingClientRect().height || 120;
      const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  const ancestors = useMemo(
    () => getSeriesAncestors(allSeries, series.id),
    [allSeries, series.id]
  );

  const childSeries = useMemo(
    () => getDirectChildSeries(allSeries, series.id),
    [allSeries, series.id]
  );

  const visibleChildSeries = useMemo(() => {
    const q = childFilter.trim();
    if (!q) return childSeries;
    return childSeries.filter((c) =>
      arabicMatchesFields([c.title, c.description, c.category], q)
    );
  }, [childSeries, childFilter]);

  const childrenAreSurahs = useMemo(
    () => childSeries.some((c) => c.title.includes("سورة")),
    [childSeries]
  );

  const recursiveStats = useMemo(() => {
    if (allSeries.length > 0 && allLessons.length > 0) {
      return getRecursiveSeriesStats(allSeries, allLessons, series.id);
    }
    return {
      directLessonsCount: lessons.length,
      totalLessonsCount: lessons.length,
      totalSeconds: lessons.reduce((acc, l) => acc + (l.durationSeconds || 0), 0),
      directChildrenCount: childSeries.length,
      totalDescendantsCount: childSeries.length,
    };
  }, [allSeries, allLessons, series.id, lessons, childSeries.length]);

  const journeySegments = useMemo(() => {
    if (childSeries.length > 0) {
      return childSeries.map((k) => ({
        id: k.id,
        title: k.title,
        done: getCompletedCountForSeries(k.id, []),
        total: getRecursiveSeriesStats(allSeries, allLessons, k.id).totalLessonsCount,
      }));
    }
    return lessons.slice(0, 60).map((l) => ({
      id: l.id,
      title: l.title,
      done: progressMap[l.id]?.completed ? 1 : 0,
      total: 1,
    }));
  }, [childSeries, allSeries, allLessons, lessons, progressMap]);

  const resumeInfo = useMemo(() => {
    const ids =
      allSeries.length > 0 ? getDescendantSeriesIds(allSeries, series.id) : new Set([series.id]);
    const pool = allLessons.length > 0 ? allLessons : lessons;
    let best: { lesson: Lesson; pct: number } | null = null;
    for (const l of pool) {
      if (!l.seriesId || !ids.has(l.seriesId)) continue;
      const pr = progressMap[l.id];
      if (!pr || pr.completed || !(pr.time > 0) || !(pr.duration > 0)) continue;
      const pct = Math.min(99, Math.round((pr.time / pr.duration) * 100));
      if (!best || pct > best.pct) best = { lesson: l, pct };
    }
    if (!best) return null;
    const pick = best;
    return {
      title: pick.lesson.title,
      pct: pick.pct,
      onPlay: () => playLesson(pick.lesson, lessons.length > 0 ? lessons : pool),
    };
  }, [allSeries, allLessons, lessons, series.id, progressMap, playLesson]);

  return (
    <main className="flex-1">
      {/* Blush-Cotton Header Band Cradling the Double-Ruled Series Plate */}
      <section className="bh-inner-hero">
        <div className="bh-wrap">
          <div className="bh-crumb">
            <nav aria-label="مسار السلسلة" className="bh-crumb__nav">
              <Link href="/#series">
                <ArrowRight className="w-4 h-4" />
                <span>جميع السلاسل</span>
              </Link>

              {ancestors.map((ancestor) => (
                <React.Fragment key={ancestor.id}>
                  <ChevronLeft className="w-3.5 h-3.5 text-[#8c3a50]/70" />
                  <Link href={`/series/${ancestor.id}`}>{ancestor.title}</Link>
                </React.Fragment>
              ))}

              <ChevronLeft className="w-3.5 h-3.5 text-[#8c3a50]/70" />
              <span className="text-[#1e2a22] font-semibold">{series.title}</span>
            </nav>

            <ShareMenu
              title={series.title}
              path={`/series/${series.id}`}
              label="مشاركة السلسلة"
              align="left"
              triggerClassName="bh-btn bh-btn--quiet bh-btn--sm"
            />
          </div>

          <div className="bh-plate">
            <div className="bh-plate__head">
              <div className="bh-plate__intro">
                <div className="bh-plate__meta">
                  <span>{series.category}</span>
                  <span
                    className={
                      series.status === "completed" ? "bh-plate__done" : "bh-plate__ongoing"
                    }
                  >
                    {series.status === "completed" ? "سلسلة مكتملة" : "سلسلة مستمرة ومحدثة"}
                  </span>
                  {childSeries.length > 0 && (
                    <span>
                      {ar(childSeries.length)}{" "}
                      {childrenAreSurahs
                        ? "سورة"
                        : childSeries.length === 1
                          ? "قائمة فرعية"
                          : "قوائم فرعية"}
                    </span>
                  )}
                  <span>
                    {ar(recursiveStats.totalLessonsCount)}{" "}
                    {lessonsWord(recursiveStats.totalLessonsCount)}
                  </span>
                  {recursiveStats.totalSeconds > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {formatTotalDurationArabic(recursiveStats.totalSeconds)}
                    </span>
                  )}
                </div>

                <h1 className="bh-plate__title text-[#3b5442]">{series.title}</h1>

                {series.description && <p className="bh-plate__desc">{series.description}</p>}
              </div>

              {lessons.length > 0 && (
                <div className="bh-plate__cta">
                  <button
                    type="button"
                    onClick={() => playLesson(lessons[0], lessons)}
                    className="bh-btn bh-btn--primary"
                  >
                    <Play className="bh-btn__icon fill-current" aria-hidden="true" />
                    <span>تشغيل من الدرس الأول</span>
                  </button>
                </div>
              )}
            </div>

            {recursiveStats.totalLessonsCount > 0 && (
              <div className="bh-plate__progress">
                <SeriesJourney
                  segments={journeySegments}
                  completed={seriesCompletedCount}
                  total={recursiveStats.totalLessonsCount}
                  resume={resumeInfo}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sub-Series / Printed Dotted-Leader Table of Contents */}
      {childSeries.length > 0 && (
        <section className="bh-paper bh-section">
          <div className="bh-wrap">
            <div className="bh-head">
              <div>
                <h2 className="bh-h2">
                  {childrenAreSurahs
                    ? `فهرس السور في «${series.title}»`
                    : `القوائم الفرعية داخل «${series.title}»`}
                </h2>
                <p className="bh-sub">
                  اختر {childrenAreSurahs ? "السورة" : "القائمة الفرعية"} لاستعراض الدروس والأقسام التابعة لها
                </p>
              </div>

              {childSeries.length > 8 && (
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-[#3b5442] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={childFilter}
                    onChange={(e) => setChildFilter(e.target.value)}
                    placeholder={childrenAreSurahs ? "ابحث باسم السورة..." : "ابحث في القوائم..."}
                    className="bh-filter-input"
                  />
                  {childFilter && (
                    <button
                      type="button"
                      onClick={() => setChildFilter("")}
                      aria-label="مسح التصفية"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-[#e8ecdf] text-[#3b5442] inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="bh-plate">
              {visibleChildSeries.length === 0 ? (
                <div className="bh-results__empty">
                  لا توجد نتائج مطابقة لـ «{childFilter.trim()}».
                </div>
              ) : (
                <ul className="bh-contents__list">
                  {visibleChildSeries.map((child) => {
                    const childStats = getRecursiveSeriesStats(allSeries, allLessons, child.id);
                    const childCompleted = getCompletedCountForSeries(child.id, []);
                    return (
                      <li key={child.id}>
                        <Link href={`/series/${child.id}`} className="bh-contents__row">
                          <span className="bh-contents__name">{child.title}</span>
                          <span className="bh-contents__dots" aria-hidden="true" />
                          <span className="bh-contents__count">
                            {ar(childStats.totalLessonsCount)}{" "}
                            {lessonsWord(childStats.totalLessonsCount)}
                            {childCompleted > 0 && (
                              <>
                                {" "}· <em>أتممت {ar(childCompleted)}</em>
                              </>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Direct Series Lessons Register inside Claude's Sage Band */}
      {(lessons.length > 0 || childSeries.length === 0) && (
        <section id="series-lessons" className="bh-section bh-lessons-band scroll-mt-32">
          <div className="bh-wrap">
            <div className="bh-lessons-head">
              <div className="bh-bandhead bh-bandhead--ink">
                <h2 className="bh-h2">
                  {childSeries.length > 0 ? "الدروس المباشرة في هذه القائمة" : "فهرس دروس السلسلة"}
                </h2>
                <p className="bh-sub">
                  مرتبة منهجياً — اضغط على أي درس للاستماع المباشر أو التحميل ({ar(lessons.length)}{" "}
                  {lessonsWord(lessons.length)})
                </p>
              </div>
            </div>

            {lessons.length === 0 ? (
              <div className="bh-empty">لم تُضف دروس إلى هذه القائمة بعد.</div>
            ) : (
              <>
                <ul className="bh-register">
                  {paginatedLessons.map((lesson) => (
                    <BotanicalLessonRow
                      key={lesson.id}
                      lesson={lesson}
                      series={series}
                      queue={lessons}
                      showDate
                    />
                  ))}
                </ul>

                {lessons.length > LESSONS_PER_PAGE && (
                  <div className="bh-pager">
                    <div>
                      عرض{" "}
                      <strong>
                        {ar(pageStartIdx + 1)} –{" "}
                        {ar(Math.min(pageStartIdx + LESSONS_PER_PAGE, lessons.length))}
                      </strong>{" "}
                      من أصل <strong>{ar(lessons.length)}</strong>{" "}
                      {lessonsWord(lessons.length)} · صفحة <strong>{ar(currentLessonsPage)}</strong>{" "}
                      من <strong>{ar(totalLessonsPages)}</strong>
                    </div>

                    <div className="bh-pager__btns">
                      <button
                        type="button"
                        disabled={currentLessonsPage <= 1}
                        onClick={() => goToLessonsPage(currentLessonsPage - 1)}
                        className="bh-btn bh-btn--quiet bh-btn--sm"
                      >
                        <ChevronRight className="w-4 h-4" />
                        <span>السابق</span>
                      </button>

                      <button
                        type="button"
                        disabled={currentLessonsPage >= totalLessonsPages}
                        onClick={() => goToLessonsPage(currentLessonsPage + 1)}
                        className="bh-btn bh-btn--primary bh-btn--sm"
                      >
                        <span>التالي</span>
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
