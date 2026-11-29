"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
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
import { EditorialLessonRow } from "./editorial/EditorialLessonRow";
import { ShareMenu } from "./ShareMenu";
import { formatTotalDurationArabic } from "@/lib/format";
import { arabicMatchesFields } from "@/lib/arabic";
import {
  getDescendantSeriesIds,
  getDirectChildSeries,
  getRecursiveSeriesStats,
  getSeriesAncestors,
} from "@/lib/seriesTree";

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
      const headerHeight = document.querySelector("header")?.getBoundingClientRect().height || 100;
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

  const childrenAreSurahs = useMemo(
    () => childSeries.some((c) => c.title.includes("سورة")),
    [childSeries]
  );
  const pct =
    recursiveStats.totalLessonsCount > 0
      ? Math.min(100, Math.round((seriesCompletedCount / recursiveStats.totalLessonsCount) * 100))
      : 0;

  return (
    <main className="editorial-paper-canvas flex-1">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 pt-8 sm:pt-12 pb-20">
        {/* Hierarchical Breadcrumb Navigation + Share */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <nav
            aria-label="مسار السلسلة"
            className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium"
          >
            <Link
              href="/#series"
              className="inline-flex items-center gap-1.5 text-[#7A4254] hover:text-[#5E2F3F] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>جميع السلاسل</span>
            </Link>

            {ancestors.map((ancestor) => (
              <React.Fragment key={ancestor.id}>
                <ChevronLeft className="w-3.5 h-3.5 text-[#B39D7B]" />
                <Link
                  href={`/series/${ancestor.id}`}
                  className="text-[#55614E] hover:text-[#7A4254] transition-colors"
                >
                  {ancestor.title}
                </Link>
              </React.Fragment>
            ))}

            <ChevronLeft className="w-3.5 h-3.5 text-[#B39D7B]" />
            <span className="text-[#57554D]">{series.title}</span>
          </nav>

          <ShareMenu
            title={series.title}
            path={`/series/${series.id}`}
            label="مشاركة السلسلة"
            variant="button"
            align="left"
          />
        </div>

        {/* Series Hero: Signature Double-Hairline Heirloom Stationery Sheet */}
        <section className="relative rounded-[22px] bg-[#FAF7F1]/92 border border-[#D8D0C2] p-2.5 sm:p-3">
          <div className="rounded-[14px] border border-[#C5AE87]/45 px-6 sm:px-10 lg:px-14 py-9 sm:py-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="min-w-0 flex-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-[#55614E]">
                  <span>{series.category}</span>
                  <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                  <span className={series.status === "completed" ? "text-[#55614E]" : "text-[#7A4254]"}>
                    {series.status === "completed" ? "سلسلة مكتملة" : "سلسلة مستمرة ومحدثة"}
                  </span>
                  {childSeries.length > 0 && (
                    <>
                      <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                      <span>
                        {childSeries.length.toLocaleString("ar-EG")}{" "}
                        {childrenAreSurahs
                          ? "سورة"
                          : childSeries.length === 1
                            ? "قائمة فرعية"
                            : "قوائم فرعية"}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                  <span>
                    {recursiveStats.totalLessonsCount.toLocaleString("ar-EG")}{" "}
                    {recursiveStats.totalLessonsCount === 1 ? "درس مسجل" : "درساً مسجلاً"}
                  </span>
                  {recursiveStats.totalSeconds > 0 && (
                    <>
                      <span aria-hidden="true" className="text-[#B39D7B]">·</span>
                      <span className="inline-flex items-center gap-1 text-[#57554D]">
                        <Clock className="w-3.5 h-3.5 text-[#95A188]" />
                        {formatTotalDurationArabic(recursiveStats.totalSeconds)}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-3 font-ed-display font-medium text-[34px] sm:text-[46px] text-[#6E3B4C] leading-[1.2]">
                  {series.title}
                </h1>

                {series.description && (
                  <p className="mt-4 text-[16px] sm:text-[17px] text-[#525048] leading-[1.9]">
                    {series.description}
                  </p>
                )}

                {lessons.length > 0 && (
                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => playLesson(lessons[0], lessons)}
                      className="group min-h-[48px] inline-flex items-center gap-3 px-7 py-3 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[15px] font-medium transition-all ring-1 ring-[#C799A3]/80 ring-offset-4 ring-offset-[#FAF7F1] hover:ring-[#7A4254] shadow-[0_8px_22px_rgba(122,66,84,0.14)] cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current mr-[-2px]" />
                      <span>تشغيل من الدرس الأول</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Quiet Personal Progress Column */}
              {recursiveStats.totalLessonsCount > 0 && (
                <div className="w-full lg:w-[270px] shrink-0 lg:border-r lg:border-[#E5E0D5] lg:pr-8 pt-6 lg:pt-0 border-t lg:border-t-0 border-[#E5E0D5]">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[13px] text-[#57554D]">
                      {seriesCompletedCount > 0 ? "تقدّمكِ في السلسلة" : "رحلتكِ مع السلسلة"}
                    </span>
                    <span className="font-ed-display text-[32px] font-normal text-[#7A4254] leading-none">
                      {pct.toLocaleString("ar-EG")}٪
                    </span>
                  </div>

                  <div
                    aria-label={`تقدّم الاستماع ${pct}%`}
                    className="mt-3 h-[3px] w-full rounded-full bg-[#E3DED5] overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-[#7A4254] transition-all duration-700 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-2.5 text-[13px] text-[#69665D]">
                    أتممتِ{" "}
                    <strong className="text-[#2E2D28] font-medium">
                      {seriesCompletedCount.toLocaleString("ar-EG")}
                    </strong>{" "}
                    من أصل{" "}
                    <strong className="text-[#55614E] font-medium">
                      {recursiveStats.totalLessonsCount.toLocaleString("ar-EG")}
                    </strong>{" "}
                    {recursiveStats.totalLessonsCount === 1 ? "درس" : "درساً"}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Sub-Series / Surahs Directory */}
        {childSeries.length > 0 && (
          <section className="mt-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-ed-display font-medium text-[28px] sm:text-[36px] text-[#6E3B4C] leading-[1.2]">
                  {childrenAreSurahs
                    ? `فهرس السور في «${series.title}»`
                    : `القوائم الفرعية داخل «${series.title}»`}
                </h2>
                <p className="mt-1.5 text-[15px] text-[#57554D]">
                  اختاري {childrenAreSurahs ? "السورة" : "القائمة الفرعية"} لاستعراض الدروس والأقسام التابعة لها
                </p>
              </div>

              {childSeries.length > 8 && (
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-[#7A4254] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={childFilter}
                    onChange={(e) => setChildFilter(e.target.value)}
                    placeholder={childrenAreSurahs ? "ابحثي باسم السورة..." : "ابحثي في القوائم..."}
                    className="w-full min-h-[42px] pr-10 pl-9 py-2 rounded-full border border-[#D5D1C7] bg-[#FAF7F1] text-[14px] text-[#2E2D28] placeholder:text-[#7E7A71] focus:outline-none focus:border-[#7A4254] transition-colors"
                  />
                  {childFilter && (
                    <button
                      type="button"
                      onClick={() => setChildFilter("")}
                      aria-label="مسح التصفية"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-[#EFE2E5] text-[#7A4254] inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="relative rounded-[22px] bg-[#FAF7F1]/90 border border-[#D8D0C2] p-2.5 sm:p-3">
              <div className="rounded-[14px] border border-[#C5AE87]/45 px-6 sm:px-10 py-6 sm:py-8">
                {visibleChildSeries.length === 0 ? (
                  <div className="py-10 text-center text-[15px] text-[#57554D]">
                    لا توجد نتائج مطابقة لـ «{childFilter.trim()}».
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10">
                    {visibleChildSeries.map((child, idx) => {
                      const childStats = getRecursiveSeriesStats(allSeries, allLessons, child.id);
                      const childCompleted = getCompletedCountForSeries(child.id, []);

                      return (
                        <Link
                          key={child.id}
                          href={`/series/${child.id}`}
                          className="group flex items-center justify-between gap-4 py-4.5 border-b border-[#E5E0D5] hover:bg-[#F3E8EA]/45 px-2.5 -mx-2.5 transition-colors duration-200"
                        >
                          <div className="flex items-baseline gap-3.5 min-w-0">
                            <span className="font-ed-display text-[14px] text-[#9A8A72] w-6 shrink-0">
                              {(idx + 1).toLocaleString("ar-EG", { minimumIntegerDigits: 2 })}
                            </span>
                            <div className="min-w-0">
                              <div className="font-ed-display font-normal text-[21px] sm:text-[22px] text-[#2E2D28] group-hover:text-[#7A4254] transition-colors leading-snug truncate">
                                {child.title}
                              </div>
                              {childCompleted > 0 && (
                                <div className="text-[11.5px] text-[#55614E] font-medium mt-0.5">
                                  أتممتِ {childCompleted.toLocaleString("ar-EG")} من{" "}
                                  {childStats.totalLessonsCount.toLocaleString("ar-EG")}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[13px] font-medium text-[#55614E] whitespace-nowrap">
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
                )}
              </div>
            </div>
          </section>
        )}

        {/* Direct Series Lessons List */}
        {(lessons.length > 0 || childSeries.length === 0) && (
          <section id="series-lessons" className="mt-14 scroll-mt-32">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-ed-display font-medium text-[28px] sm:text-[36px] text-[#6E3B4C] leading-[1.2]">
                  {childSeries.length > 0 ? "الدروس المباشرة في هذه القائمة" : "فهرس دروس السلسلة"}
                </h2>
                <p className="mt-1.5 text-[15px] text-[#57554D]">
                  مرتّبة منهجياً — اضغطي على أي درس للاستماع المباشر أو التحميل
                </p>
              </div>

              <span className="text-[13.5px] font-medium text-[#55614E]">
                {lessons.length.toLocaleString("ar-EG")}{" "}
                {lessons.length === 1 ? "درس" : "دروس"}
              </span>
            </div>

            {lessons.length === 0 ? (
              <div className="bg-[#FAF7F1]/80 border border-[#DDD7CB] p-14 text-center text-[15px] text-[#57554D]">
                لم تُضف دروس إلى هذه القائمة بعد.
              </div>
            ) : (
              <>
                <div className="divide-y divide-[#DCD7CC] border-y border-[#DCD7CC]">
                  {paginatedLessons.map((lesson, idx) => (
                    <EditorialLessonRow
                      key={lesson.id}
                      lesson={lesson}
                      series={series}
                      queue={lessons}
                      indexNumber={lesson.episodeNumber ?? pageStartIdx + idx + 1}
                      showDate
                    />
                  ))}
                </div>

                {lessons.length > LESSONS_PER_PAGE && (
                  <nav
                    aria-label="التنقل بين صفحات دروس السلسلة"
                    className="mt-9 flex flex-col sm:flex-row items-center justify-between gap-4"
                  >
                    <div className="text-[14.5px] text-[#57554D]">
                      عرض{" "}
                      <strong className="text-[#7A4254] font-semibold">
                        {(pageStartIdx + 1).toLocaleString("ar-EG")} –{" "}
                        {Math.min(pageStartIdx + LESSONS_PER_PAGE, lessons.length).toLocaleString(
                          "ar-EG"
                        )}
                      </strong>{" "}
                      من أصل{" "}
                      <strong className="text-[#55614E] font-semibold">
                        {lessons.length.toLocaleString("ar-EG")}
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
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
