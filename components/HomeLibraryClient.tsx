"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Play, Search, X } from "lucide-react";
import type { DatabasePayload, Series } from "@/lib/types";
import { useAudioPlayer } from "./AudioPlayerContext";
import { BotanicalLessonRow } from "./botanical/BotanicalLessonRow";
import { SeriesProgressOrb } from "./SeriesProgressOrb";
import { formatTotalDurationArabic } from "@/lib/format";
import { arabicMatchesFields } from "@/lib/arabic";
import {
  getDescendantSeriesIds,
  getDirectChildSeries,
  getRecursiveSeriesStats,
  getSeriesPathLabel,
} from "@/lib/seriesTree";
import { handleSmartNavScroll } from "./Navbar";

const ar = (n: number) => n.toLocaleString("ar-EG");
const lessonsWord = (n: number) => (n === 1 ? "درس" : n === 2 ? "درسان" : n <= 10 ? "دروس" : "درساً");

/*
 * Artwork (all public domain / CC0, see public/images/botanical/CREDITS.md):
 *  - Irises and the hand-coloured peony are lifted from uncoloured plates of Basilius
 *    Besler, Hortus Eystettensis (1640 ed., Biodiversity Heritage Library).
 *  - The wild rose is Pierre-Joseph Redouté, Les Roses, Rosa villosa (Cleveland Museum of Art, CC0).
 */

export function HomeLibraryClient({ data }: { data: DatabasePayload }) {
  const { playLesson, progressMap, currentLesson, isPlaying } = useAudioPlayer();

  const getCompletedForSeries = (seriesId: string) => {
    const ids = getDescendantSeriesIds(data.series, seriesId);
    return data.lessons.filter(
      (l) => l.seriesId && ids.has(l.seriesId) && progressMap[l.id]?.completed
    ).length;
  };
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

  const singleLessonsCount = useMemo(
    () => data.lessons.filter((l) => !l.seriesId).length,
    [data.lessons]
  );

  const filteredSeries = useMemo(() => {
    const isSearching = Boolean(searchQuery.trim());
    return data.series.filter((s) => {
      // On the main homepage, show top-level (root) series unless the user is actively searching
      const hasValidParent = Boolean(s.parentId && seriesMap.has(s.parentId));
      if (!isSearching && hasValidParent) return false;
      if (!isSearching) return true;

      const fullPath = getSeriesPathLabel(data.series, s.id);
      return arabicMatchesFields([s.title, s.description, s.category, fullPath], searchQuery);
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

  // Instant results right beneath the search field (ignores the lesson tab so people always find what they type)
  const instantSearchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return null;

    const matchedSeries = data.series.filter((s) => {
      const fullPath = getSeriesPathLabel(data.series, s.id);
      return arabicMatchesFields([s.title, s.description, s.category, fullPath], q);
    });

    const matchedLessons = data.lessons.filter((l) => {
      const seriesPath = l.seriesId ? getSeriesPathLabel(data.series, l.seriesId) : "";
      return arabicMatchesFields([l.title, l.description, l.notes, l.category, seriesPath], q);
    });

    return {
      series: matchedSeries,
      lessons: matchedLessons,
      total: matchedSeries.length + matchedLessons.length,
    };
  }, [data.series, data.lessons, searchQuery]);

  const latestLesson = data.lessons[0] || null;
  const latestIsPlaying = Boolean(latestLesson && currentLesson?.id === latestLesson.id && isPlaying);

  const totalLessonsPages = Math.max(1, Math.ceil(filteredLessons.length / LESSONS_PER_PAGE));
  const currentLessonsPage = Math.min(lessonsPage, totalLessonsPages);
  const pageStartIdx = (currentLessonsPage - 1) * LESSONS_PER_PAGE;
  const paginatedLessons = filteredLessons.slice(pageStartIdx, pageStartIdx + LESSONS_PER_PAGE);

  const goToLessonsPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalLessonsPages, nextPage));
    setLessonsPage(clamped);
    const el = document.getElementById("lessons");
    if (el) {
      const headerHeight = document.querySelector("header")?.getBoundingClientRect().height || 120;
      const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  return (
    <main className="flex-1">
      {/* ================================================================= */}
      {/* Hero: the engraved garden wrapped by a cotton-paper band         */}
      {/* ================================================================= */}
      <section id="hero" className="bh-hero" aria-labelledby="bh-title">
        <img
          className="bh-art bh-art--iris"
          src="/images/botanical/iris-engraving-1400.jpg"
          srcSet="/images/botanical/iris-engraving-800.jpg 800w, /images/botanical/iris-engraving-1400.jpg 1400w"
          sizes="(max-width: 640px) 272px, 680px"
          width={1400}
          height={1536}
          alt=""
          fetchPriority="high"
        />
        <img
          className="bh-art bh-art--peony"
          src="/images/botanical/peony-handcoloured-1600.jpg"
          srcSet="/images/botanical/peony-handcoloured-800.jpg 800w, /images/botanical/peony-handcoloured-1600.jpg 1600w"
          sizes="(max-width: 640px) 248px, 37vw"
          width={1600}
          height={1271}
          alt=""
        />

        <div className="bh-band bh-paper">
          <div className="bh-band__inner">
            <div className="bh-band__copy">
              <h1 id="bh-title" className="bh-title">
                أنزله بعلمه
                <span className="sr-only"> — دروس الأستاذة فاطمة حجازي في تفسير القرآن الكريم</span>
              </h1>

              <p className="bh-verse">
                ﴿لَّـٰكِنِ ٱللَّهُ يَشْهَدُ بِمَآ أَنزَلَ إِلَيْكَ ۖ أَنزَلَهُۥ بِعِلْمِهِۦ﴾
                <cite>سورة النساء: ١٦٦</cite>
              </p>

              <p className="bh-lede">
                دروس الأستاذة فاطمة حجازي في تفسير القرآن الكريم، للاستماع المباشر والتحميل المجاني.
              </p>

              <div className="bh-cta-row">
                <div className="bh-actions">
                  {latestLesson && (
                    <button
                      type="button"
                      className="bh-btn bh-btn--primary"
                      onClick={() => playLesson(latestLesson, data.lessons)}
                    >
                      <Play className="w-4 h-4 fill-current" style={{ marginInlineEnd: -2 }} aria-hidden="true" />
                      <span>{latestIsPlaying ? "يُشغَّل الآن: أحدث درس" : "استمع لأحدث درس"}</span>
                    </button>
                  )}
                  <a
                    href="/#series"
                    className="bh-link"
                    onClick={(e) => handleSmartNavScroll(e, "/#series")}
                  >
                    تصفح السور والسلاسل
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
                {latestLesson && (
                  <span className="bh-now-playing">
                    أحدث درس: <bdi>{latestLesson.title}</bdi>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* Search: a fill-in line on the paper                              */}
      {/* ================================================================= */}
      <div className="bh-paper">
        <section className="bh-search bh-wrap" aria-label="البحث في المكتبة">
          <label htmlFor="bh-search-input" className="bh-search__label">
            عمّ تبحث اليوم؟
          </label>
          <div className="bh-search__field">
            <Search className="bh-search__icon" aria-hidden="true" />
            <input
              id="bh-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearchQuery("");
              }}
              placeholder="مثل: سورة البقرة، يوسف، مقدسيات"
              className="bh-search__input"
              autoComplete="off"
              enterKeyHint="search"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="bh-search__clear"
                aria-label="مسح البحث"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {!instantSearchResults && (
            <p className="bh-tally">
              في المكتبة <strong>{ar(data.series.length)}</strong> سلسلة وسورة،
              و<strong>{ar(data.lessons.length)}</strong> درساً ومحاضرة.
            </p>
          )}

          {instantSearchResults && (
            <div className="bh-results" aria-live="polite">
              <div className="bh-results__head">
                <span>
                  نتائج «<strong>{searchQuery.trim()}</strong>»:{" "}
                  <strong>{ar(instantSearchResults.series.length)}</strong> سلسلة وسورة،{" "}
                  <strong>{ar(instantSearchResults.lessons.length)}</strong> درساً
                </span>
                <button type="button" onClick={() => setSearchQuery("")} className="bh-link">
                  مسح البحث
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {instantSearchResults.total === 0 ? (
                <div className="bh-results__empty">
                  لا نتائج لـ «{searchQuery.trim()}». جرّب اسم السورة أو كلمة أخرى من عنوان الدرس.
                </div>
              ) : (
                <div className="bh-results__body">
                  {instantSearchResults.series.length > 0 && (
                    <div className="bh-results__group">
                      <div className="bh-results__title">
                        السور والسلاسل ({ar(instantSearchResults.series.length)})
                      </div>
                      {instantSearchResults.series.slice(0, 8).map((s) => {
                        const st = getRecursiveSeriesStats(data.series, data.lessons, s.id);
                        const parentPath = s.parentId ? getSeriesPathLabel(data.series, s.parentId) : null;
                        return (
                          <Link key={s.id} href={`/series/${s.id}`} className="bh-hit" style={{ textDecoration: "none" }}>
                            <span className="min-w-0">
                              {parentPath && <span className="bh-hit__path block truncate">{parentPath}</span>}
                              <span className="bh-hit__name block truncate">{s.title}</span>
                            </span>
                            <span className="bh-hit__meta">
                              {ar(st.totalLessonsCount)} {lessonsWord(st.totalLessonsCount)}
                              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {instantSearchResults.lessons.length > 0 && (
                    <div className="bh-results__group">
                      <div className="bh-results__title">
                        الدروس ({ar(instantSearchResults.lessons.length)})
                      </div>
                      {instantSearchResults.lessons.slice(0, 15).map((lesson) => {
                        const pathLabel = lesson.seriesId
                          ? getSeriesPathLabel(data.series, lesson.seriesId)
                          : "درس مفرد";
                        return (
                          <div key={lesson.id} className="bh-hit">
                            <span className="flex items-center gap-3 min-w-0">
                              <button
                                type="button"
                                className="bh-play"
                                style={{ width: "2.5rem", height: "2.5rem", marginTop: 0, flex: "none" }}
                                onClick={() => playLesson(lesson, instantSearchResults.lessons)}
                                aria-label={`تشغيل: ${lesson.title}`}
                              >
                                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                              </button>
                              <span className="min-w-0">
                                <Link href={`/lessons/${lesson.id}`} className="bh-hit__name block truncate">
                                  {lesson.title}
                                </Link>
                                <span className="bh-hit__path block truncate">{pathLabel}</span>
                              </span>
                            </span>
                            <Link href={`/lessons/${lesson.id}`} className="bh-link" style={{ fontSize: "0.875rem", flex: "none" }}>
                              فتح الدرس
                            </Link>
                          </div>
                        );
                      })}
                      {instantSearchResults.lessons.length > 15 && (
                        <div className="mt-3 text-center">
                          <a href="#lessons" className="bh-link">
                            عرض كل الدروس المطابقة ({ar(instantSearchResults.lessons.length)}) في الأسفل
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* Series                                                            */}
        {/* ================================================================= */}
        <section id="series" className="bh-section bh-wrap" aria-labelledby="bh-series-h">
          <div className="bh-head">
            <div>
              <h2 id="bh-series-h" className="bh-h2">
                السلاسل العلمية والمنهجية
              </h2>
              <p className="bh-sub">شروحات مرتبة ومترابطة للاستماع والمتابعة المنهجية</p>
            </div>
          </div>

          {filteredSeries.length === 0 ? (
            <div className="bh-empty">لا توجد سلاسل تطابق بحثك. جرّب اسم سورة أو كلمة أقصر.</div>
          ) : filteredSeries.length === 1 && !searchQuery.trim() ? (
            (() => {
              const featured = filteredSeries[0];
              const recStats = getRecursiveSeriesStats(data.series, data.lessons, featured.id);
              const directChildren = getDirectChildSeries(data.series, featured.id);
              const quickSurahs = directChildren.slice(0, 6);

              return (
                <div className="bh-spread">
                  <div>
                    <h3 className="bh-feature__name">{featured.title}</h3>
                    <div className="bh-feature__facts">
                      {featured.category} · {featured.status === "completed" ? "سلسلة مكتملة" : "سلسلة مستمرة ومحدّثة"}
                      {directChildren.length > 0 && <> · {ar(directChildren.length)} سورة وقائمة فرعية</>}
                      {" "}· {ar(recStats.totalLessonsCount)} {lessonsWord(recStats.totalLessonsCount)}
                    </div>
                    <p className="bh-feature__desc">
                      {featured.description ||
                        "شروحات وتدبرات منهجية مرتّبة حسب السور القرآنية للأستاذة فاطمة حجازي."}
                    </p>
                    {recStats.totalLessonsCount > 0 && (
                      <div className="bh-feature__progress">
                        <SeriesProgressOrb
                          completedCount={getCompletedForSeries(featured.id)}
                          totalCount={recStats.totalLessonsCount}
                          variant="hero"
                          tone="botanical"
                        />
                      </div>
                    )}
                    <div className="bh-feature__cta">
                      <Link href={`/series/${featured.id}`} className="bh-btn bh-btn--quiet">
                        {directChildren.length > 0
                          ? `استعراض جميع السور (${ar(directChildren.length)})`
                          : "فتح السلسلة"}
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {quickSurahs.length > 0 && (
                    <div>
                      <h3 className="bh-index__title">ابدأ من السورة</h3>
                      <ul className="bh-index">
                        {quickSurahs.map((child) => {
                          const childStats = getRecursiveSeriesStats(data.series, data.lessons, child.id);
                          const childCompleted = getCompletedForSeries(child.id);
                          return (
                            <li key={child.id} className="bh-index__item">
                              <Link href={`/series/${child.id}`} className="bh-index__link">
                                <SeriesProgressOrb
                                  completedCount={childCompleted}
                                  totalCount={childStats.totalLessonsCount}
                                  variant="compact"
                                  tone="botanical"
                                />
                                <span className="min-w-0">
                                  <span className="bh-index__name block">{child.title}</span>
                                  <span className="bh-index__meta">
                                    {ar(childStats.totalLessonsCount)} {lessonsWord(childStats.totalLessonsCount)}
                                    {childCompleted > 0 && <em> · أتممت {ar(childCompleted)}</em>}
                                  </span>
                                </span>
                                <ArrowLeft className="bh-index__go w-5 h-5" aria-hidden="true" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                      {directChildren.length > quickSurahs.length && (
                        <div className="bh-index__more">
                          <Link href={`/series/${featured.id}`} className="bh-link">
                            بقية السور ({ar(directChildren.length - quickSurahs.length)} سورة أخرى)
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className={`bh-entries ${filteredSeries.length === 2 ? "bh-entries--2" : "bh-entries--3"}`}>
              {filteredSeries.map((series) => {
                const recStats = getRecursiveSeriesStats(data.series, data.lessons, series.id);
                const directChildren = getDirectChildSeries(data.series, series.id);
                const isNestedMatch = Boolean(series.parentId && seriesMap.has(series.parentId));
                const completed = getCompletedForSeries(series.id);

                return (
                  <Link key={series.id} href={`/series/${series.id}`} className="bh-entry">
                    <div className="bh-entry__facts">
                      {series.category} · {series.status === "completed" ? "مكتملة" : "مستمرة"}
                      {directChildren.length > 0 && <> · {ar(directChildren.length)} فرعي</>}
                    </div>
                    {isNestedMatch && (
                      <div className="bh-entry__path truncate">
                        {getSeriesPathLabel(data.series, series.parentId ?? null)}
                      </div>
                    )}
                    <h3 className="bh-entry__title">{series.title}</h3>
                    <p className="bh-entry__desc">
                      {series.description || "سلسلة علمية منهجية للأستاذة فاطمة حجازي."}
                    </p>
                    {directChildren.length > 0 && (
                      <div className="bh-entry__children">
                        {directChildren
                          .slice(0, 3)
                          .map((c) => c.title)
                          .join("، ")}
                        {directChildren.length > 3 && ` وغيرها (${ar(directChildren.length - 3)})`}
                      </div>
                    )}
                    <div className="bh-entry__foot">
                      <span className="flex items-center gap-3">
                        {recStats.totalLessonsCount > 0 && (
                          <SeriesProgressOrb
                            completedCount={completed}
                            totalCount={recStats.totalLessonsCount}
                            variant="compact"
                            tone="botanical"
                          />
                        )}
                        <span>
                          {ar(recStats.totalLessonsCount)} {lessonsWord(recStats.totalLessonsCount)}
                          {recStats.totalSeconds > 0 && <> · {formatTotalDurationArabic(recStats.totalSeconds)}</>}
                        </span>
                      </span>
                      <span className="bh-entry__open">
                        استعراض
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* The teacher's words, with Redouté's wild rose                    */}
        {/* ================================================================= */}
        <section className="bh-words" aria-label="من كلمات الأستاذة">
          <img
            className="bh-words__rose"
            src="/images/botanical/rose-villosa-1200.jpg"
            srcSet="/images/botanical/rose-villosa-700.jpg 700w, /images/botanical/rose-villosa-1200.jpg 1200w"
            sizes="(max-width: 640px) 240px, 34vw"
            width={1200}
            height={1015}
            alt=""
            loading="lazy"
          />
          <div className="bh-wrap">
            <figure className="bh-words__body" style={{ margin: 0 }}>
              <blockquote>
                <p className="bh-words__text">
                  «ما طابت الحياةُ إلا بالعيش <em>في رحابِ القرآن</em>، ولا استقامت الخطى إلا بالسعي لأجلِه
                  في كلّ ميدان؛ ففي قُربِه سكينةٌ تُرمِّمُ شتاتَ الروح، وفي صُحبتِه أنسٌ يَشفي الجروح. هنا
                  نُصاحب الآيةَ تأمُّلاً وعملاً، ليبقى أثرُها في القلبِ حيّاً لا يزول»
                </p>
              </blockquote>
              <figcaption className="bh-words__sign">الأستاذة فاطمة حجازي</figcaption>
            </figure>
          </div>
        </section>

        {/* ================================================================= */}
        {/* Latest lessons                                                    */}
        {/* ================================================================= */}
        <section id="lessons" className="bh-section bh-wrap" aria-labelledby="bh-lessons-h" style={{ borderTop: "1px solid var(--rule)" }}>
          <div className="bh-head">
            <div>
              <h2 id="bh-lessons-h" className="bh-h2">
                أحدث الدروس والمحاضرات الصوتية
              </h2>
              <p className="bh-sub">استمع مباشرة، أو حمّل الدرس بصيغة MP3</p>
            </div>

            {singleLessonsCount > 0 && (
              <div className="bh-tabs" role="group" aria-label="تصفية الدروس">
                <button
                  type="button"
                  className="bh-tab"
                  aria-pressed={lessonTab === "all"}
                  onClick={() => setLessonTab("all")}
                >
                  جميع الدروس ({ar(data.lessons.length)})
                </button>
                <button
                  type="button"
                  className="bh-tab"
                  aria-pressed={lessonTab === "single"}
                  onClick={() => setLessonTab("single")}
                >
                  دروس مفردة ({ar(singleLessonsCount)})
                </button>
              </div>
            )}
          </div>

          {filteredLessons.length === 0 ? (
            <div className="bh-empty">لا توجد دروس تطابق بحثك. امسح البحث لعرض أحدث الدروس.</div>
          ) : (
            <>
              <ul className="bh-register">
                {paginatedLessons.map((lesson) => (
                  <BotanicalLessonRow
                    key={lesson.id}
                    lesson={lesson}
                    series={lesson.seriesId ? seriesMap.get(lesson.seriesId) : null}
                    queue={filteredLessons}
                    showDate
                  />
                ))}
              </ul>

              {filteredLessons.length > LESSONS_PER_PAGE && (
                <nav className="bh-pager" aria-label="صفحات الدروس">
                  <div>
                    الدروس <strong>{ar(pageStartIdx + 1)}–{ar(Math.min(pageStartIdx + LESSONS_PER_PAGE, filteredLessons.length))}</strong>{" "}
                    من <strong>{ar(filteredLessons.length)}</strong> · صفحة {ar(currentLessonsPage)} من{" "}
                    {ar(totalLessonsPages)}
                  </div>
                  <div className="bh-pager__btns">
                    <button
                      type="button"
                      className="bh-btn bh-btn--quiet bh-btn--sm"
                      disabled={currentLessonsPage <= 1}
                      onClick={() => goToLessonsPage(currentLessonsPage - 1)}
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      السابق
                    </button>
                    <button
                      type="button"
                      className="bh-btn bh-btn--quiet bh-btn--sm"
                      disabled={currentLessonsPage >= totalLessonsPages}
                      onClick={() => goToLessonsPage(currentLessonsPage + 1)}
                    >
                      التالي
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
