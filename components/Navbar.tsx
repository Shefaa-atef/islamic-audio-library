"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Headphones,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { LogoAnzalahu } from "./LogoAnzalahu";
import { NotificationBell } from "./NotificationBell";

export const MAIN_NAV_ITEMS = [
  { href: "/", label: "الرئيسية", icon: null as "book" | "headphones" | null },
  { href: "/#series", label: "السلاسل العلمية", icon: "book" as "book" | "headphones" | null },
  { href: "/#lessons", label: "الدروس والمحاضرات", icon: "headphones" as "book" | "headphones" | null },
];

export function renderNavIcon(icon: "book" | "headphones" | null, sizeClass = "w-4 h-4") {
  if (icon === "book") return <BookOpen className={`${sizeClass} text-[#3D6B52]`} />;
  if (icon === "headphones") return <Headphones className={`${sizeClass} text-[#B8559B]`} />;
  return null;
}

export function handleSmartNavScroll(e: React.MouseEvent, href: string) {
  if (typeof window === "undefined") return;
  if (window.location.pathname !== "/") return;
  if (href === "/") {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (href.startsWith("/#")) {
    const targetId = href.slice(2);
    const el = document.getElementById(targetId);
    if (el) {
      e.preventDefault();
      const headerHeight = document.querySelector("header")?.getBoundingClientRect().height || 120;
      const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      window.history.replaceState(null, "", href);
    }
  }
}

const DEFAULT = {
  header: "sticky top-0 z-40 border-b border-[#EAD5E1] bg-[#FAF3F6]/90 backdrop-blur-md transition-all",
  beta: "bg-gradient-to-l from-[#2E5741] via-[#3D6B52] to-[#6F2B5F] text-white border-b border-white/10",
  betaPill: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/18 border border-white/25 font-bold shrink-0",
  link: "px-3.5 py-2 rounded-xl text-[#2B1626] font-medium hover:text-[#8E3A7A] hover:bg-[#EBC6DD]/40 transition-colors flex items-center gap-1.5",
  menuBtn: "p-2 rounded-xl border border-[#EAD5E1] bg-white text-[#8E3A7A] hover:bg-[#EBC6DD]/30 transition-colors",
  drawer: "md:hidden border-t border-[#EAD5E1] bg-[#FAF3F6] px-4 pt-3 pb-6 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150",
  drawerLink: "px-4 py-2.5 rounded-xl font-medium text-[#2B1626] hover:bg-[#EBC6DD]/40 hover:text-[#8E3A7A] flex items-center gap-2",
  betaClose: "absolute left-3 sm:left-4 p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer",
};

const BOTANICAL = {
  header: "bh-header sticky top-0 z-40",
  beta: "bh-beta",
  betaPill: "bh-beta__pill",
  link: "bh-nav-link",
  menuBtn: "bh-menu-btn",
  drawer: "bh-drawer lg:hidden",
  drawerLink: "bh-drawer-link",
  betaClose: "bh-beta__close absolute left-2 sm:left-3 cursor-pointer",
};

interface NavbarProps {
  siteName: string;
  /** "botanical" is the homepage stationery look; other pages keep the default. */
  variant?: "default" | "botanical";
  /** When given, a search button sits beside the notifications bell. */
  onSearchClick?: () => void;
}

export function Navbar({ siteName, variant = "default", onSearchClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [betaBannerVisible, setBetaBannerVisible] = useState(true);
  const bot = variant === "botanical";
  const k = bot ? BOTANICAL : DEFAULT;

  const banner = betaBannerVisible && (
        <div className={k.beta}>
          <div className="max-w-6xl mx-auto px-4 py-1.5 flex items-center justify-center gap-2.5 text-[11px] sm:text-xs relative">
            <span className={k.betaPill}>
              {!bot && <Sparkles className="w-3 h-3 text-[#EBC6DD]" />}
              <span>نسخة تجريبية</span>
            </span>
            <p className="text-white/95 leading-snug text-center pl-6 sm:pl-0">
              {bot && <span className="sm:hidden">نضيف دروساً جديدة تباعاً.</span>}
              <span className={bot ? "hidden sm:inline" : undefined}>يجري حالياً استكمال المادة العلمية وإضافة المزايا الجديدة تمهيداً للانطلاق الرسمي قريباً؛ نسعد بملاحظاتكم واقتراحاتكم.</span>
            </p>
            <button
              type="button"
              onClick={() => setBetaBannerVisible(false)}
              aria-label="إغلاق التنبيه"
              className={k.betaClose}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
  );

  return (
    <header className={k.header}>
      {/* Subtle Beta Announcement Strip */}
      <div className="hidden md:block">{banner}</div>

      <div className={`max-w-6xl mx-auto px-4 h-20 flex items-center justify-between gap-4 ${bot ? "bh-header__bar" : ""}`}>
        {/* Logo and Brand */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label={siteName}
        >
          {bot ? (
            <span className="flex items-center gap-3">
              <img
                src="/images/logo-anzalahu.png"
                alt=""
                width={48}
                height={48}
                className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 object-contain"
              />
              <span className="bh-brand-name md:hidden">أنزله بعلمه</span>
              <span className="hidden md:flex flex-col">
                <span className="bh-brand-name">الأستاذة فاطمة حجازي</span>
                <span className="bh-brand-sub hidden sm:block">أنزله بعلمه · المكتبة الصوتية</span>
              </span>
            </span>
          ) : (
            <LogoAnzalahu variant="header" />
          )}
        </Link>

        {/* Desktop Navigation Links */}
        <nav className={`hidden ${bot ? "lg:flex" : "md:flex"} items-center gap-1.5 lg:gap-2 text-sm`}>
          {MAIN_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleSmartNavScroll(e, item.href)}
              className={k.link}
            >
              {!bot && renderNavIcon(item.icon, "w-4 h-4")}
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="mr-1.5 flex items-center gap-2">
            {onSearchClick && (
              <button
                type="button"
                onClick={onSearchClick}
                className={k.menuBtn}
                aria-label="البحث في المكتبة"
                title="البحث في المكتبة"
                data-search-trigger=""
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
            )}
            <NotificationBell tone={bot ? "botanical" : "default"} />
          </div>
        </nav>

        {/* Mobile menu button + Notifications Bell */}
        <div className={`flex ${bot ? "lg:hidden bh-header__controls" : "md:hidden"} items-center gap-2`}>
          {bot && (
            <div className="hidden md:flex items-center gap-2">
              {onSearchClick && (
                <button type="button" className={k.menuBtn} aria-label="البحث في المكتبة"
                  data-search-trigger="" onClick={onSearchClick}>
                  <Search size={20} />
                </button>
              )}
              <NotificationBell tone="botanical" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={k.menuBtn}
            aria-label={mobileMenuOpen ? "إغلاق القائمة الرئيسية" : "فتح القائمة الرئيسية"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className={k.drawer}>
          <div className="md:hidden">
          <div className="py-2">
            <div className="bh-brand-name">{siteName}</div>
            <div className="bh-brand-sub">أنزله بعلمه · المكتبة الصوتية</div>
          </div>
          <div className="mobile-menu-tools">
            {onSearchClick && (
              <button type="button" data-search-trigger="" onClick={() => {
                setMobileMenuOpen(false);
                onSearchClick();
              }}><Search size={18} /> البحث في المكتبة</button>
            )}
            <NotificationBell tone={bot ? "botanical" : "default"} showLabel />
          </div>
          </div>
          <nav className="flex flex-col gap-2">
            {MAIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleSmartNavScroll(e, item.href);
                }}
                className={k.drawerLink}
              >
                {!bot && renderNavIcon(item.icon, "w-4 h-4")}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="md:hidden">{banner}</div>
        </div>
      )}
    </header>
  );
}
