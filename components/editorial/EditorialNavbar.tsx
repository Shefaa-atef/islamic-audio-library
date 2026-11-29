"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FolderOpen, Headphones, Menu, Play, Search, X } from "lucide-react";
import type { DatabasePayload } from "@/lib/types";
import { MAIN_NAV_ITEMS, handleSmartNavScroll } from "@/components/Navbar";
import { NotificationBell } from "@/components/NotificationBell";
import { useAudioPlayer } from "@/components/AudioPlayerContext";
import { arabicMatchesFields } from "@/lib/arabic";
import { getRecursiveSeriesStats, getSeriesPathLabel } from "@/lib/seriesTree";
import { EditorialBrandMark } from "./EditorialBrandMark";

interface EditorialNavbarProps {
  data: DatabasePayload;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function EditorialNavbar({
  data,
  searchQuery,
  onSearchChange,
}: EditorialNavbarProps) {
  const { playLesson } = useAudioPlayer();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [betaBannerVisible, setBetaBannerVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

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

  const toggleSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen((prev) => !prev);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F1E9]/94 backdrop-blur-md border-b border-[#DCD7CC]">
      {/* Subtle Muted-Sage Announcement Line */}
      {betaBannerVisible && (
        <div className="bg-[#55614E] text-[#F5F1E9]">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-14 py-1.5 flex items-center justify-center gap-2 text-[11.5px] sm:text-[12.5px] relative">
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#F5F1E9]/14 text-[#F5F1E9] font-medium text-[11px] shrink-0">
              نسخة تجريبية
            </span>
            <p className="text-[#F5F1E9]/92 leading-snug text-center pl-8 sm:pl-0">
              يجري حالياً استكمال المادة العلمية وإضافة المزايا الجديدة تمهيداً للانطلاق الرسمي قريباً؛ نسعد بملاحظاتكم واقتراحاتكم.
            </p>
            <button
              type="button"
              onClick={() => setBetaBannerVisible(false)}
              aria-label="إغلاق التنبيه"
              className="absolute left-2 sm:left-5 min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-full hover:bg-white/12 text-[#F5F1E9]/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Airy Minimal Editorial Navigation Bar */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-14 h-[68px] sm:h-[76px] flex items-center justify-between gap-4">
        <Link
          href="/"
          onClick={(e) => handleSmartNavScroll(e, "/")}
          className="min-h-[44px] inline-flex items-center group"
          aria-label={data.settings.siteName}
        >
          <EditorialBrandMark compact />
        </Link>

        {/* Desktop & Tablet Navigation Links + Circular Search & Notification */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-6 lg:gap-9 shrink-0">
          {MAIN_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleSmartNavScroll(e, item.href)}
              className="min-h-[44px] inline-flex items-center text-[15px] font-medium text-[#2E2D28] hover:text-[#7A4254] relative after:content-[''] after:absolute after:bottom-2.5 after:inset-x-0 after:h-[1px] after:bg-[#7A4254] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-right whitespace-nowrap transition-colors"
            >
              {item.label}
            </Link>
          ))}

          {/* Search Circle directly next to Notification Bell */}
          <div className="pr-4 border-r border-[#DCD7CC] flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleSearch}
              aria-label="البحث في المكتبة"
              aria-expanded={searchOpen}
              title="البحث في الدروس والسور"
              className={`min-w-[44px] min-h-[44px] rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                searchOpen || searchQuery.trim()
                  ? "bg-[#7A4254] border-[#7A4254] text-[#FAF7F1]"
                  : "bg-[#FAF7F1]/85 border-[#D5D1C7] text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254]"
              }`}
            >
              {searchOpen ? <X className="w-[18px] h-[18px]" /> : <Search className="w-[18px] h-[18px]" />}
            </button>

            <div className="editorial-bell-wrap flex items-center">
              <NotificationBell />
            </div>
          </div>
        </nav>

        {/* Mobile Control: Only Burger Button (Search & Notifications live inside the drawer) */}
        <div className="flex md:hidden items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#D5D1C7] bg-[#FAF7F1] text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "إغلاق القائمة الرئيسية" : "فتح القائمة الرئيسية"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Airy Editorial Search Drawer directly under header */}
      {searchOpen && (
        <div className="border-t border-[#DCD7CC] bg-[#FAF7F1]/98 shadow-[0_18px_42px_rgba(46,45,40,0.09)]">
          <div className="max-w-[920px] mx-auto px-4 sm:px-8 py-4 sm:py-5">
            <div className="relative flex items-center border-b border-[#B8B2A5] focus-within:border-[#7A4254] transition-colors">
              <Search className="w-5 h-5 text-[#7A4254] shrink-0 ml-3" />
              <label htmlFor="editorial-library-search" className="sr-only">
                البحث في المكتبة الصوتية
              </label>
              <input
                ref={inputRef}
                id="editorial-library-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    if (searchQuery) onSearchChange("");
                    else setSearchOpen(false);
                  }
                }}
                placeholder="ابحثي عن درس، سورة، أو سلسلة علمية (مثال: البقرة، يوسف، مقدسيات)..."
                className="w-full min-h-[48px] py-2.5 pl-10 bg-transparent text-[16px] text-[#2E2D28] placeholder:text-[#7A776E] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="مسح البحث"
                  className="absolute left-0 min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-full hover:bg-[#EFE2E5] text-[#7A4254] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Instant Search Results inside Drawer */}
            {instantSearchResults && (
              <div className="mt-4 text-right">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5E0D6] text-[13px] text-[#57554D]">
                  <span>
                    نتائج البحث عن «<strong className="text-[#7A4254]">{searchQuery.trim()}</strong>»:{" "}
                    <strong className="text-[#55614E]">{instantSearchResults.series.length}</strong>{" "}
                    سلسلة/سورة و{" "}
                    <strong className="text-[#7A4254]">{instantSearchResults.lessons.length}</strong>{" "}
                    درس
                  </span>
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="text-[#7A4254] hover:underline font-medium cursor-pointer"
                  >
                    مسح البحث
                  </button>
                </div>

                {instantSearchResults.total === 0 ? (
                  <div className="py-8 text-center text-[15px] text-[#57554D]">
                    لم يتم العثور على نتائج مطابقة لـ «{searchQuery.trim()}». جرّبي البحث باسم السورة أو كلمة أخرى.
                  </div>
                ) : (
                  <div className="max-h-[24rem] overflow-y-auto divide-y divide-[#E7E3D9]">
                    {instantSearchResults.series.length > 0 && (
                      <div className="py-3.5">
                        <div className="text-[12px] font-semibold text-[#55614E] mb-2 flex items-center gap-1.5">
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>السلاسل والسور المطابقة ({instantSearchResults.series.length})</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 divide-[#ECE8DF]">
                          {instantSearchResults.series.slice(0, 6).map((s) => {
                            const st = getRecursiveSeriesStats(data.series, data.lessons, s.id);
                            const parentPath = s.parentId
                              ? getSeriesPathLabel(data.series, s.parentId)
                              : null;
                            return (
                              <Link
                                key={s.id}
                                href={`/series/${s.id}`}
                                onClick={() => setSearchOpen(false)}
                                className="group min-h-[48px] flex items-center justify-between gap-2 py-2.5 border-b border-[#ECE8DF] hover:bg-[#F3EFE6]/70 px-1.5 transition-colors"
                              >
                                <div className="min-w-0">
                                  {parentPath && (
                                    <div className="text-[11px] text-[#55614E] truncate">
                                      {parentPath}
                                    </div>
                                  )}
                                  <div className="font-ed-serif text-[18px] font-semibold text-[#2E2D28] group-hover:text-[#7A4254] truncate">
                                    {s.title}
                                  </div>
                                </div>
                                <span className="shrink-0 text-[12.5px] text-[#55614E] flex items-center gap-1.5">
                                  <span>{st.totalLessonsCount.toLocaleString("ar-EG")} درس</span>
                                  <ArrowLeft className="w-3.5 h-3.5 text-[#7A4254]" />
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {instantSearchResults.lessons.length > 0 && (
                      <div className="py-3.5">
                        <div className="text-[12px] font-semibold text-[#7A4254] mb-2 flex items-center gap-1.5">
                          <Headphones className="w-3.5 h-3.5" />
                          <span>الدروس المطابقة ({instantSearchResults.lessons.length})</span>
                        </div>
                        <div className="divide-y divide-[#ECE8DF]">
                          {instantSearchResults.lessons.slice(0, 10).map((lesson) => {
                            const pathLabel = lesson.seriesId
                              ? getSeriesPathLabel(data.series, lesson.seriesId)
                              : "درس مفرد";
                            return (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between gap-3 py-2.5 px-1.5 hover:bg-[#F3EFE6]/70 transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playLesson(lesson, instantSearchResults.lessons);
                                    }}
                                    aria-label={`تشغيل ${lesson.title}`}
                                    className="w-9 h-9 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] flex items-center justify-center shrink-0 cursor-pointer"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current mr-[-1px]" />
                                  </button>
                                  <div className="min-w-0 flex-1">
                                    <Link
                                      href={`/lessons/${lesson.id}`}
                                      onClick={() => setSearchOpen(false)}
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
                                  onClick={() => setSearchOpen(false)}
                                  className="shrink-0 text-[13px] font-medium text-[#7A4254] hover:underline px-2 py-1"
                                >
                                  فتح ←
                                </Link>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer: Contains Search, Navigation Links & Notifications */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DCD7CC] bg-[#FAF7F1] px-5 pt-4 pb-5 shadow-[0_20px_48px_rgba(46,45,40,0.12)] max-h-[calc(100svh-72px)] overflow-y-auto">
          {/* 1. Mobile Search Input */}
          <div className="relative flex items-center border-b border-[#C5BEB0] focus-within:border-[#7A4254] transition-colors pb-1">
            <Search className="w-[18px] h-[18px] text-[#7A4254] shrink-0 ml-2.5" />
            <label htmlFor="editorial-mobile-search" className="sr-only">
              البحث في المكتبة الصوتية
            </label>
            <input
              id="editorial-mobile-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحثي عن درس، سورة، أو سلسلة..."
              className="w-full min-h-[44px] py-2 pl-9 bg-transparent text-[15.5px] text-[#2E2D28] placeholder:text-[#7A776E] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="مسح البحث"
                className="absolute left-0 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full hover:bg-[#EFE2E5] text-[#7A4254] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Instant Search Results inside Mobile Drawer */}
          {instantSearchResults && (
            <div className="mt-3 mb-2 pb-3 border-b border-[#E7E3D9] text-right">
              <div className="flex items-center justify-between gap-2 text-[12.5px] text-[#69665D] mb-2">
                <span>
                  النتائج:{" "}
                  <strong className="text-[#55614E]">
                    {instantSearchResults.series.length.toLocaleString("ar-EG")}
                  </strong>{" "}
                  سلسلة ·{" "}
                  <strong className="text-[#7A4254]">
                    {instantSearchResults.lessons.length.toLocaleString("ar-EG")}
                  </strong>{" "}
                  درس
                </span>
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="text-[#7A4254] font-medium cursor-pointer"
                >
                  مسح
                </button>
              </div>

              {instantSearchResults.total === 0 ? (
                <p className="py-4 text-center text-[14px] text-[#69665D]">
                  لا توجد نتائج مطابقة لـ «{searchQuery.trim()}».
                </p>
              ) : (
                <div className="max-h-[16rem] overflow-y-auto divide-y divide-[#ECE8DF]">
                  {instantSearchResults.series.slice(0, 4).map((s) => (
                    <Link
                      key={s.id}
                      href={`/series/${s.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between gap-2 py-2.5 text-[15px] text-[#2E2D28] hover:text-[#7A4254]"
                    >
                      <span className="font-ed-display truncate">{s.title}</span>
                      <ArrowLeft className="w-3.5 h-3.5 text-[#7A4254] shrink-0" />
                    </Link>
                  ))}
                  {instantSearchResults.lessons.slice(0, 6).map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between gap-2.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          playLesson(lesson, instantSearchResults.lessons);
                          setMobileMenuOpen(false);
                        }}
                        aria-label={`تشغيل ${lesson.title}`}
                        className="w-8 h-8 rounded-full bg-[#7A4254] text-[#FAF7F1] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current mr-[-1px]" />
                      </button>
                      <Link
                        href={`/lessons/${lesson.id}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex-1 min-w-0 text-[14.5px] font-medium text-[#2E2D28] hover:text-[#7A4254] truncate"
                      >
                        {lesson.title}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. Primary Navigation Links */}
          <nav aria-label="قائمة الجوال" className="mt-2 flex flex-col divide-y divide-[#E7E3D9]">
            {MAIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleSmartNavScroll(e, item.href);
                }}
                className="min-h-[50px] flex items-center justify-between text-[16px] font-medium text-[#2E2D28] hover:text-[#7A4254] py-2"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="text-[#95A188] text-sm">
                  ←
                </span>
              </Link>
            ))}

            {/* 3. Embedded Notifications & Announcements */}
            <div className="pt-0.5">
              <NotificationBell embedded />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
