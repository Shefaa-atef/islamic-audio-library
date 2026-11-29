"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Send, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { LogoAnzalahu } from "./LogoAnzalahu";
import { ContactModal } from "./ContactModal";
import { MAIN_NAV_ITEMS, handleSmartNavScroll, renderNavIcon } from "./Navbar";
import { useAudioPlayer } from "./AudioPlayerContext";

const DEFAULT = {
  footer: "mt-10 border-t border-[#EAD5E1] bg-gradient-to-b from-[#FAF3F6] to-[#F5E6EE] pt-10 transition-all",
  grid: "grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#EAD5E1]",
  about: "text-xs sm:text-sm text-[#5C3D55] leading-relaxed max-w-md",
  h4: "font-serif-arabic text-base font-bold text-[#8E3A7A]",
  list: "space-y-2 text-xs sm:text-sm text-[#5C3D55]",
  navLink: "hover:text-[#8E3A7A] transition-colors flex items-center gap-1.5",
  tg: "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#EAD5E1] text-[#8E3A7A] hover:bg-[#FAF3F6] font-semibold transition-all shadow-2xs",
  mail: "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EBF4EE] border border-[#C8DFCF] text-[#2E5741] hover:bg-[#D9EBDF] font-semibold transition-all shadow-2xs cursor-pointer",
  bottom: "pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E4E65]",
  waqf: "flex items-center gap-1.5 text-[11px] text-[#3D6B52] font-semibold",
};

const BOTANICAL = {
  footer: "bh-footer bh-paper",
  grid: "bh-footer__grid",
  about: "bh-footer__about",
  h4: "bh-footer__h",
  list: "bh-footer__list",
  navLink: "bh-footer__link",
  tg: "bh-btn bh-btn--quiet bh-btn--sm",
  mail: "bh-btn bh-btn--quiet bh-btn--sm",
  bottom: "bh-footer__bottom",
  waqf: "bh-footer__waqf",
};

export function Footer({
  settings,
  variant = "default",
}: {
  settings: SiteSettings;
  /** "botanical" is the homepage stationery look; other pages keep the default. */
  variant?: "default" | "botanical";
}) {
  const [contactOpen, setContactOpen] = useState(false);
  const { currentLesson } = useAudioPlayer();
  const bot = variant === "botanical";
  const k = bot ? BOTANICAL : DEFAULT;

  if (bot) {
    // Homepage footer: one centred column, quiet and soft.
    return (
      <footer className={`bh-footer ${currentLesson ? "pb-28" : "pb-10"}`}>
        <div className="bh-footer__inner">
          <img src="/images/logo-anzalahu.png" alt="" width={64} height={64} className="bh-footer__logo" />
          <div className="bh-footer__name">الأستاذة فاطمة حجازي</div>
          <div className="bh-footer__motto">«أنزله بعلمه» — منصة الدروس والشروحات المنهجية</div>
          <p className="bh-footer__about">
            منصة علمية ودعوية مباركة تعنى بنشر شروحات القرآن الكريم والسنة النبوية، العقيدة، الفقه،
            الرقائق وتزكية النفوس، والتربية الإيمانية للأستاذة فاطمة حجازي.
          </p>
          <div className="bh-footer__contact">
            {settings.telegramUrl ? (
              <a href={settings.telegramUrl} target="_blank" rel="noreferrer" className="bh-btn bh-btn--quiet bh-btn--sm">
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>قناة التيليجرام الرسمية</span>
              </a>
            ) : null}
            <button type="button" onClick={() => setContactOpen(true)} className="bh-btn bh-btn--quiet bh-btn--sm">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>تواصل معنا عبر البريد</span>
            </button>
          </div>
          <p className="bh-footer__waqf">جُعل هذا الموقع وقفاً خالصاً لوجه الله تعالى ونفعاً لعموم المسلمين</p>
          <p className="bh-footer__copy">
            جميع الحقوق محفوظة © {new Date().getFullYear()} — منصة الأستاذة فاطمة حجازي «أنزله بعلمه»
          </p>
        </div>
        <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      </footer>
    );
  }

  return (
    <footer
      className={`${k.footer} ${
        currentLesson ? "pb-28" : "pb-8"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4">
        {/* Main Footer Grid */}
        <div className={k.grid}>
          {/* Column 1: Identity & Description */}
          <div className="md:col-span-2 space-y-4">
            {bot ? (
              <div className="flex items-center gap-3">
                <img src="/images/logo-anzalahu.png" alt="" width={48} height={48} className="w-12 h-12 object-contain shrink-0" />
                <div>
                  <div className="bh-brand-name">الأستاذة فاطمة حجازي</div>
                  <div className="bh-brand-sub">«أنزله بعلمه» — منصة الدروس والشروحات المنهجية</div>
                </div>
              </div>
            ) : (
              <LogoAnzalahu variant="footer" />
            )}
            <p className={k.about}>
              منصة علمية ودعوية مباركة تعنى بنشر شروحات القرآن الكريم والسنة النبوية، العقيدة، الفقه،
              الرقائق وتزكية النفوس، والتربية الإيمانية للأستاذة فاطمة حجازي.
            </p>
          </div>

          {/* Column 2: Navigation Links (Synced automatically with top Navbar) */}
          <div className="space-y-3">
            <h4 className={k.h4}>
              أقسام المنصة
            </h4>
            <ul className={k.list}>
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleSmartNavScroll(e, item.href)}
                    className={k.navLink}
                  >
                    {!bot && renderNavIcon(item.icon, "w-3.5 h-3.5")}
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Communication */}
          <div className="space-y-3">
            <h4 className={k.h4}>
              التواصل
            </h4>
            <ul className={k.list}>
              {settings.telegramUrl ? (
                <li>
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={k.tg}
                  >
                    <Send className={bot ? "w-4 h-4" : "w-3.5 h-3.5 text-[#3D6B52]"} />
                    <span>قناة التيليجرام الرسمية</span>
                  </a>
                </li>
              ) : null}

              <li>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className={k.mail}
                >
                  <Mail className={bot ? "w-4 h-4" : "w-3.5 h-3.5 text-[#3D6B52]"} />
                  <span>تواصل معنا عبر البريد</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className={k.bottom}>
          <div>
            جميع الحقوق محفوظة © {new Date().getFullYear()} — منصة الأستاذة فاطمة حجازي «أنزله بعلمه»
          </div>
          <div className={k.waqf}>
            {!bot && <Sparkles className="w-3.5 h-3.5 text-[#3D6B52]" />}
            <span>جُعل هذا الموقع وقفاً خالصاً لوجه الله تعالى ونفعاً لعموم المسلمين</span>
          </div>
        </div>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  );
}
