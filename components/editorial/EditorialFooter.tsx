"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Send } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { ContactModal } from "@/components/ContactModal";
import { MAIN_NAV_ITEMS, handleSmartNavScroll } from "@/components/Navbar";
import { useAudioPlayer } from "@/components/AudioPlayerContext";
import { EditorialBrandMark } from "./EditorialBrandMark";

export function EditorialFooter({ settings }: { settings: SiteSettings }) {
  const [contactOpen, setContactOpen] = useState(false);
  const { currentLesson } = useAudioPlayer();

  return (
    <footer
      className={`relative overflow-hidden border-t border-[#D6D3C9] bg-[#ECECE3]/85 pt-14 transition-all ${
        currentLesson ? "pb-32" : "pb-12"
      }`}
    >
      {/* Whisper-quiet monochrome olive botanical etching in far-left corner */}
      <img
        src="/images/editorial/botanical-etching-sprig.webp"
        alt=""
        aria-hidden="true"
        width={260}
        height={260}
        style={{ transform: "scale(-1, -1)" }}
        className="botanical-paper-blend hidden lg:block absolute bottom-0 left-0 w-56 opacity-[0.16]"
      />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#D5D3C8]">
          {/* Identity & Literary Mission */}
          <div className="md:col-span-5 space-y-4">
            <EditorialBrandMark />
            <p className="text-[15px] text-[#57554D] leading-[1.9] max-w-md">
              منصة علمية ودعوية مباركة تعنى بنشر شروحات القرآن الكريم والسنة النبوية، العقيدة،
              الفقه، الرقائق وتزكية النفوس، والتربية الإيمانية للأستاذة فاطمة حجازي.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-ed-serif text-[20px] font-semibold text-[#2E2D28]">
              أقسام المنصة
            </h4>
            <ul className="space-y-2 text-[15px] text-[#57554D]">
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleSmartNavScroll(e, item.href)}
                    className="min-h-[38px] inline-flex items-center hover:text-[#7A4254] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Communication */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-ed-serif text-[20px] font-semibold text-[#2E2D28]">
              التواصل والمتابعة
            </h4>
            <div className="flex flex-col items-start gap-2.5 text-[14px]">
              {settings.telegramUrl ? (
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-[#55614E]/60 text-[#3F4939] hover:bg-[#55614E] hover:text-[#FAF7F1] font-medium transition-colors whitespace-nowrap"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>قناة التيليجرام الرسمية</span>
                </a>
              ) : null}

              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="min-h-[44px] inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>تواصل معنا عبر البريد</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Colophon Footer Line */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#69665D]">
          <div>
            جميع الحقوق محفوظة © {new Date().getFullYear()} — منصة الأستاذة فاطمة حجازي «أنزله بعلمه»
          </div>
          <div className="font-ed-serif text-[15px] text-[#55614E] font-medium text-center sm:text-left">
            جُعل هذا الموقع وقفاً خالصاً لوجه الله تعالى ونفعاً لعموم المسلمين
          </div>
        </div>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  );
}
