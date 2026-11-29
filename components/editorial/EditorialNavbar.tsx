"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { MAIN_NAV_ITEMS, handleSmartNavScroll } from "@/components/Navbar";
import { NotificationBell } from "@/components/NotificationBell";
import { EditorialBrandMark } from "./EditorialBrandMark";

interface EditorialNavbarProps {
  siteName: string;
}

export function EditorialNavbar({ siteName }: EditorialNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [betaBannerVisible, setBetaBannerVisible] = useState(true);

  return (
    <header className="sticky top-0 z-40 bg-[#F5F1E9]/92 backdrop-blur-md border-b border-[#DCD7CC]">
      {/* Subtle Muted-Sage Announcement Line (inspired by Maison Fleur's slim top announcement) */}
      {betaBannerVisible && (
        <div className="bg-[#55614E] text-[#F5F1E9]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-1.5 flex items-center justify-center gap-2 text-[11.5px] sm:text-[12.5px] relative">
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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 h-[68px] sm:h-[76px] flex items-center justify-between gap-4">
        <Link
          href="/"
          onClick={(e) => handleSmartNavScroll(e, "/")}
          className="min-h-[44px] inline-flex items-center group"
          aria-label={siteName}
        >
          <EditorialBrandMark compact />
        </Link>

        {/* Desktop & Tablet Navigation Links */}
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

          <div className="editorial-bell-wrap pr-4 border-r border-[#DCD7CC] flex items-center">
            <NotificationBell />
          </div>
        </nav>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <div className="editorial-bell-wrap">
            <NotificationBell />
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#D5D1C7] bg-[#FAF7F1] text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "إغلاق القائمة الرئيسية" : "فتح القائمة الرئيسية"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DCD7CC] bg-[#FAF7F1] px-6 py-4 shadow-sm">
          <nav aria-label="قائمة الجوال" className="flex flex-col divide-y divide-[#E7E3D9]">
            {MAIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleSmartNavScroll(e, item.href);
                }}
                className="min-h-[48px] flex items-center justify-between text-[16px] font-medium text-[#2E2D28] hover:text-[#7A4254] py-2"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="text-[#95A188] text-sm">
                  ←
                </span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
