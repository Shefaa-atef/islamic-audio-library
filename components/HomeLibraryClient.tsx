"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Play, Search, X } from "lucide-react";
import type { DatabasePayload, Series } from "@/lib/types";
import { useAudioPlayer } from "./AudioPlayerContext";
import { BotanicalLessonRow } from "./botanical/BotanicalLessonRow";
import { Cartouche, SeriesJourney } from "./botanical/Ornaments";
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
 *  - The irises are lifted from an uncoloured plate of Basilius
 *    Besler, Hortus Eystettensis (1640 ed., Biodiversity Heritage Library).
 *  - The wild rose is Pierre-Joseph Redouté, Les Roses, Rosa villosa (Cleveland Museum of Art, CC0).
 */

interface HomeLibraryClientProps {
  data: DatabasePayload;
  searchOpen?: boolean;
  onSearchClose?: () => void;
}

export function HomeLibraryClient({ data, searchOpen = false, onSearchClose }: HomeLibraryClientProps) {
  const { playLesson, progressMap, currentLesson, isPlaying } = useAudioPlayer();

  const getCompletedForSeries = (seriesId: string) => {
    const ids = getDescendantSeriesIds(data.series, seriesId);
    return data.lessons.filter(
      (l) => l.seriesId && ids.has(l.seriesId) && progressMap[l.id]?.completed
    ).length;
  };
  /* One segment per part of the series (its surahs); a series without parts
     is mapped lesson by lesson, capped so the map stays legible. */
  const journeySegments = (seriesId: string) => {
    const kids = getDirectChildSeries(data.series, seriesId);
    if (kids.length > 0) {
      return kids.map((k) => ({
        id: k.id,
        title: k.title,
        done: getCompletedForSeries(k.id),
        total: getRecursiveSeriesStats(data.series, data.lessons, k.id).totalLessonsCount,
      }));
    }
    return data.lessons
      .filter((l) => l.seriesId === seriesId)
      .slice(0, 60)
      .map((l) => ({ id: l.id, title: l.title, done: progressMap[l.id]?.completed ? 1 : 0, total: 1 }));
  };

  /* The lesson in this series that was left halfway, furthest along first. */
  const resumeFor = (seriesId: string) => {
    const ids = getDescendantSeriesIds(data.series, seriesId);
    let best: { lesson: (typeof data.lessons)[number]; pct: number } | null = null;
    for (const l of data.lessons) {
      if (!l.seriesId || !ids.has(l.seriesId)) continue;
      const pr = progressMap[l.id];
      if (!pr || pr.completed || !(pr.time > 0) || !(pr.duration > 0)) continue;
      const pct = Math.min(99, Math.round((pr.time / pr.duration) * 100));
      if (!best || pct > best.pct) best = { lesson: l, pct };
    }
    if (!best) return null;
    const pick = best;
    return { title: pick.lesson.title, pct: pick.pct, onPlay: () => playLesson(pick.lesson, data.lessons) };
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [lessonTab, setLessonTab] = useState<"all" | "single">("all");
  const [lessonsPage, setLessonsPage] = useState(1);
  const LESSONS_PER_PAGE = 5;
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setLessonsPage(1);
  }, [searchQuery, lessonTab]);

  /* ---------- search panel (opened from the header) ---------- */
  const closeSearch = useCallback(
    (keepQuery = false) => {
      if (!keepQuery) setSearchQuery("");
      onSearchClose?.();
      // return focus to whichever search button is visible
      requestAnimationFrame(() => {
        const triggers = Array.from(document.querySelectorAll<HTMLElement>("[data-search-trigger]"));
        triggers.find((el) => el.offsetParent !== null)?.focus();
      });
    },
    [onSearchClose]
  );

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen, closeSearch]);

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

  // Instant results inside the search panel (ignores the lesson tab so people always find what they type)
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
  const filtering = Boolean(searchQuery.trim()) && !searchOpen;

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

  const isFeaturedView = filteredSeries.length === 1 && !searchQuery.trim();

  return (
    <main className="flex-1">
      {/* ================================================================= */}
      {/* Hero: the engraved garden wrapped by a cotton-paper band         */}
      {/* ================================================================= */}
      <section id="hero" className="bh-hero" aria-labelledby="bh-title">
        <div
          className="bh-iris"
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const art = event.currentTarget;
            const bounds = art.getBoundingClientRect();
            art.style.setProperty("--iris-x", `${event.clientX - bounds.left}px`);
            art.style.setProperty("--iris-y", `${event.clientY - bounds.top}px`);
            art.dataset.dots = "true";
          }}
          onPointerLeave={(event) => {
            delete event.currentTarget.dataset.dots;
          }}
        >
          <img
          className="bh-iris__image"
          src="/images/botanical/iris-engraving-1400.jpg"
          srcSet="/images/botanical/iris-engraving-800.jpg 800w, /images/botanical/iris-engraving-1400.jpg 1400w"
          sizes="(max-width: 640px) 320px, 680px"
          width={1400}
          height={1536}
          alt=""
          fetchPriority="high"
        />
          <img
          className="bh-iris__image bh-iris__dots"
          src="/images/botanical/iris-engraving-1400.jpg"
          srcSet="/images/botanical/iris-engraving-800.jpg 800w, /images/botanical/iris-engraving-1400.jpg 1400w"
          sizes="(max-width: 640px) 320px, 680px"
          width={1400}
          height={1536}
          alt=""
          aria-hidden="true"
        />
        </div>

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

              <div className="bh-actions">
                {latestLesson && (
                  <button
                    type="button"
                    className="bh-btn bh-btn--primary"
                    onClick={() => playLesson(latestLesson, data.lessons)}
                  >
                    <Play className="bh-btn__icon fill-current" aria-hidden="true" />
                    <span>{latestIsPlaying ? "يُشغَّل الآن" : "استمع لأحدث درس"}</span>
                  </button>
                )}
                <a
                  href="/#series"
                  className="bh-btn bh-btn--quiet"
                  onClick={(e) => handleSmartNavScroll(e, "/#series")}
                >
                  <BookOpen className="bh-btn__icon" aria-hidden="true" />
                  <span>تصفح السور والسلاسل</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bh-paper">
        {/* ================================================================= */}
        {/* The library in two figures, set in cartouche frames               */}
        {/* ================================================================= */}
        <section className="bh-figures bh-wrap" aria-label="محتوى المكتبة">
          <Cartouche className="bh-figure">
            <span className="bh-figure__num">{ar(data.series.length)}</span>
            <span className="bh-figure__label">سلسلة وسورة</span>
          </Cartouche>
          <Cartouche className="bh-figure">
            <span className="bh-figure__num">{ar(data.lessons.length)}</span>
            <span className="bh-figure__label">درساً ومحاضرة</span>
          </Cartouche>
        </section>

        {filtering && (
          <div className="bh-wrap">
            <div className="bh-filter-note" role="status">
              <span>
                تعرض الصفحة نتائج البحث عن «<strong>{searchQuery.trim()}</strong>»
              </span>
              <button type="button" className="bh-link" onClick={() => setSearchQuery("")}>
                مسح البحث
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* Series: plates on a blush ground, full width                      */}
        {/* ================================================================= */}
        <section id="series" className="bh-plates-band" aria-labelledby="bh-series-h">
          <div className="bh-wrap">
            <header className="bh-bandhead">
              <h2 id="bh-series-h" className="bh-bandhead__title">
                السلاسل العلمية والمنهجية
              </h2>
              <p className="bh-bandhead__sub">شروحات مرتبة ومترابطة للاستماع والمتابعة المنهجية</p>
            </header>

            {filteredSeries.length === 0 ? (
              <div className="bh-empty">لا توجد سلاسل تطابق بحثك. جرّب اسم سورة أو كلمة أقصر.</div>
            ) : (
              <div className="bh-plates">
                {filteredSeries.map((series) => {
                  const recStats = getRecursiveSeriesStats(data.series, data.lessons, series.id);
                  const directChildren = getDirectChildSeries(data.series, series.id);
                  const isNestedMatch = Boolean(series.parentId && seriesMap.has(series.parentId));
                  const completed = getCompletedForSeries(series.id);
                  const contents = directChildren.slice(0, isFeaturedView ? 9 : 6);

                  return (
                    <article key={series.id} className="bh-plate">
                      <div className="bh-plate__head">
                        <div className="bh-plate__intro">
                          <div className="bh-plate__meta">
                            <span>{series.category}</span>
                            <span className={series.status === "completed" ? "bh-plate__done" : "bh-plate__ongoing"}>
                              {series.status === "completed" ? "سلسلة مكتملة" : "سلسلة مستمرة"}
                            </span>
                          </div>
                          {isNestedMatch && (
                            <div className="bh-plate__path">{getSeriesPathLabel(data.series, series.parentId ?? null)}</div>
                          )}
                          <h3 className="bh-plate__title">
                            <Link href={`/series/${series.id}`}>{series.title}</Link>
                          </h3>
                          <p className="bh-plate__desc">
                            {series.description || "سلسلة علمية منهجية للأستاذة فاطمة حجازي."}
                          </p>
                        </div>
                        <Link href={`/series/${series.id}`} className="bh-btn bh-btn--primary bh-plate__cta">
                          <span>
                            {directChildren.length > 0
                              ? `استعراض السلسلة كاملة (${ar(directChildren.length)})`
                              : "فتح السلسلة"}
                          </span>
                        </Link>
                      </div>

                      {contents.length > 0 && (
                        <div className="bh-contents">
                          <div className="bh-contents__title">من فهرس السلسلة</div>
                          <ul className="bh-contents__list">
                            {contents.map((child) => {
                              const st = getRecursiveSeriesStats(data.series, data.lessons, child.id);
                              const childDone = getCompletedForSeries(child.id);
                              return (
                                <li key={child.id}>
                                  <Link href={`/series/${child.id}`} className="bh-contents__row">
                                    <span className="bh-contents__name">{child.title}</span>
                                    <span className="bh-contents__dots" aria-hidden="true" />
                                    <span className="bh-contents__count">
                                      {ar(st.totalLessonsCount)} {lessonsWord(st.totalLessonsCount)}
                                      {childDone > 0 && <em> · أتممت {ar(childDone)}</em>}
                                    </span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                          {directChildren.length > contents.length && (
                            <div className="bh-contents__more">
                              و{ar(directChildren.length - contents.length)} أخرى في الفهرس الكامل للسلسلة
                            </div>
                          )}
                        </div>
                      )}

                      {recStats.totalLessonsCount > 0 && (
                        <div className="bh-plate__progress">
                          <SeriesJourney
                            segments={journeySegments(series.id)}
                            completed={completed}
                            total={recStats.totalLessonsCount}
                            resume={resumeFor(series.id)}
                          />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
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
              <span className="bh-qmark bh-qmark--open" aria-hidden="true">
                &ldquo;
              </span>
              <span className="bh-qmark bh-qmark--close" aria-hidden="true">
                &rdquo;
              </span>
              <blockquote>
                <p className="bh-words__text">
                  ما طابت الحياةُ إلا بالعيش <em>في رحابِ القرآن</em>، ولا استقامت الخطى إلا بالسعي لأجلِه في
                  كلّ ميدان؛ ففي قُربِه سكينةٌ تُرمِّمُ شتاتَ الروح، وفي صُحبتِه أنسٌ يَشفي الجروح. هنا نُصاحب
                  الآيةَ تأمُّلاً وعملاً، ليبقى أثرُها في القلبِ حيّاً لا يزول
                </p>
              </blockquote>
              <figcaption className="bh-words__sign">الأستاذة فاطمة حجازي</figcaption>
            </figure>
          </div>
        </section>

        {/* ================================================================= */}
        {/* Latest lessons                                                    */}
        {/* ================================================================= */}
        <section id="lessons" className="bh-section bh-lessons-band" aria-labelledby="bh-lessons-h">
          <div className="bh-wrap">
            <div className="bh-lessons-head">
              <header className="bh-bandhead bh-bandhead--ink">
                <h2 id="bh-lessons-h" className="bh-bandhead__title">
                  أحدث الدروس والمحاضرات
                </h2>
                <p className="bh-bandhead__sub">استمع مباشرة، أو حمّل الدرس بصيغة MP3</p>
              </header>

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
                      seriesPath={lesson.seriesId ? getSeriesPathLabel(data.series, lesson.seriesId) : undefined}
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
          </div>
        </section>
      </div>

      {/* ================================================================= */}
      {/* Search panel, opened from the header's search button              */}
      {/* ================================================================= */}
      {searchOpen && (
        <div className="bh-sheet" role="dialog" aria-modal="true" aria-labelledby="bh-search-label">
          <div className="bh-sheet__backdrop" onClick={() => closeSearch()} />
          <div className="bh-sheet__panel bh-paper">
            <div className="bh-wrap">
              <div className="bh-sheet__top">
                <label id="bh-search-label" htmlFor="bh-search-input" className="bh-search__label">
                  عمّ تبحث اليوم؟
                </label>
                <button type="button" className="bh-menu-btn" onClick={() => closeSearch()} aria-label="إغلاق البحث">
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <div className="bh-search__field">
                <Search className="bh-search__icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="bh-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="مثل: سورة البقرة، يوسف، مقدسيات"
                  className="bh-search__input"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    className="bh-search__clear"
                    aria-label="مسح البحث"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {!instantSearchResults && (
                <p className="bh-tally">ابحث باسم السورة، أو بعنوان الدرس، أو بموضوعه.</p>
              )}

              {instantSearchResults && (
                <div className="bh-results" aria-live="polite">
                  <div className="bh-results__head">
                    <span>
                      نتائج «<strong>{searchQuery.trim()}</strong>»:{" "}
                      <strong>{ar(instantSearchResults.series.length)}</strong> سلسلة وسورة،{" "}
                      <strong>{ar(instantSearchResults.lessons.length)}</strong> درساً
                    </span>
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
                              <Link
                                key={s.id}
                                href={`/series/${s.id}`}
                                className="bh-hit"
                                style={{ textDecoration: "none" }}
                                onClick={() => closeSearch()}
                              >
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
                                    <Link
                                      href={`/lessons/${lesson.id}`}
                                      className="bh-hit__name block truncate"
                                      onClick={() => closeSearch()}
                                    >
                                      {lesson.title}
                                    </Link>
                                    <span className="bh-hit__path block truncate">{pathLabel}</span>
                                  </span>
                                </span>
                                <Link
                                  href={`/lessons/${lesson.id}`}
                                  className="bh-link"
                                  style={{ fontSize: "0.875rem", flex: "none" }}
                                  onClick={() => closeSearch()}
                                >
                                  فتح الدرس
                                </Link>
                              </div>
                            );
                          })}
                          {instantSearchResults.lessons.length > 15 && (
                            <div className="mt-3 text-center">
                              <a
                                href="#lessons"
                                className="bh-link"
                                onClick={(e) => {
                                  e.preventDefault();
                                  closeSearch(true);
                                  requestAnimationFrame(() =>
                                    document.getElementById("lessons")?.scrollIntoView({ behavior: "smooth" })
                                  );
                                }}
                              >
                                عرض كل الدروس المطابقة ({ar(instantSearchResults.lessons.length)}) في الصفحة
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
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
