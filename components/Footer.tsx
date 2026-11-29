"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Send, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { LogoAnzalahu } from "./LogoAnzalahu";
import { ContactModal } from "./ContactModal";
import { MAIN_NAV_ITEMS, handleSmartNavScroll, renderNavIcon } from "./Navbar";
import { useAudioPlayer } from "./AudioPlayerContext";

export function Footer({ settings }: { settings: SiteSettings }) {
  const [contactOpen, setContactOpen] = useState(false);
  const { currentLesson } = useAudioPlayer();

  return (
    <footer
      className={`mt-10 border-t border-[#EAD5E1] bg-gradient-to-b from-[#FAF3F6] to-[#F5E6EE] pt-10 transition-all ${
        currentLesson ? "pb-28" : "pb-8"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#EAD5E1]">
          {/* Column 1: Identity & Description */}
          <div className="md:col-span-2 space-y-4">
            <LogoAnzalahu variant="footer" />
            <p className="text-xs sm:text-sm text-[#5C3D55] leading-relaxed max-w-md">
              منصة علمية ودعوية مباركة تعنى بنشر شروحات القرآن الكريم والسنة النبوية، العقيدة، الفقه،
              الرقائق وتزكية النفوس، والتربية الإيمانية للأستاذة فاطمة حجازي.
            </p>
          </div>

          {/* Column 2: Navigation Links (Synced automatically with top Navbar) */}
          <div className="space-y-3">
            <h4 className="font-serif-arabic text-base font-bold text-[#8E3A7A]">
              أقسام المنصة
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5C3D55]">
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleSmartNavScroll(e, item.href)}
                    className="hover:text-[#8E3A7A] transition-colors flex items-center gap-1.5"
                  >
                    {renderNavIcon(item.icon, "w-3.5 h-3.5")}
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Communication */}
          <div className="space-y-3">
            <h4 className="font-serif-arabic text-base font-bold text-[#8E3A7A]">
              التواصل
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#5C3D55]">
              {settings.telegramUrl ? (
                <li>
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#EAD5E1] text-[#8E3A7A] hover:bg-[#FAF3F6] font-semibold transition-all shadow-2xs"
                  >
                    <Send className="w-3.5 h-3.5 text-[#3D6B52]" />
                    <span>قناة التيليجرام الرسمية</span>
                  </a>
                </li>
              ) : null}

              <li>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EBF4EE] border border-[#C8DFCF] text-[#2E5741] hover:bg-[#D9EBDF] font-semibold transition-all shadow-2xs cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-[#3D6B52]" />
                  <span>تواصل معنا عبر البريد</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E4E65]">
          <div>
            جميع الحقوق محفوظة © {new Date().getFullYear()} — منصة الأستاذة فاطمة حجازي «أنزله بعلمه»
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#3D6B52] font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#3D6B52]" />
            <span>جُعل هذا الموقع وقفاً خالصاً لوجه الله تعالى ونفعاً لعموم المسلمين</span>
          </div>
        </div>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  );
}
