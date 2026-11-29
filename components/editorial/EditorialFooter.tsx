"use client";

import React, { useState } from "react";
import { Mail, Send } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { ContactModal } from "@/components/ContactModal";
import { useAudioPlayer } from "@/components/AudioPlayerContext";
import { EditorialBrandMark } from "./EditorialBrandMark";
import { ScrollReveal, useSubtleParallax } from "./EditorialMotion";

export function EditorialFooter({ settings }: { settings: SiteSettings }) {
  const [contactOpen, setContactOpen] = useState(false);
  const { currentLesson } = useAudioPlayer();
  const footerEtchingRef = useSubtleParallax(0.05);

  return (
    <footer
      className={`editorial-sage-band relative overflow-hidden border-t border-[#CFD4C8] pt-16 sm:pt-20 transition-all ${
        currentLesson ? "pb-44" : "pb-12"
      }`}
    >
      {/* Whisper-quiet monochrome olive botanical etching in far-left corner */}
      <img
        ref={footerEtchingRef}
        data-base-transform="scale(-1, -1)"
        src="/images/editorial/botanical-etching-sprig.webp"
        alt=""
        aria-hidden="true"
        width={260}
        height={260}
        style={{ transform: "scale(-1, -1)" }}
        className="botanical-paper-blend hidden lg:block absolute bottom-0 left-0 w-52 opacity-[0.13] will-change-transform"
      />

      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 relative z-10">
        {/* Minimal 2-Zone Editorial Colophon: Larger Brand Mark (Right) + Bio & Contact Icons (Left) */}
        <ScrollReveal variant="fade">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-center pb-12 sm:pb-14 border-b border-[#2E2D28]/10">
          {/* Right Side: Generous Brand Mark */}
          <div className="md:col-span-5 flex justify-start">
            <EditorialBrandMark size="lg" />
          </div>

          {/* Left Side: Concise Mission Copy + Subtle Contact Icons Directly Underneath */}
          <div className="md:col-span-6 md:col-start-7">
            <p className="text-[15px] text-[#57554D] leading-[1.95] max-w-[46ch]">
              منصة علمية ودعوية مباركة تُعنى بنشر شروحات القرآن الكريم والسنة النبوية، العقيدة،
              الفقه، الرقائق وتزكية النفوس، والتربية الإيمانية للأستاذة فاطمة حجازي.
            </p>

            {/* Contact Icons Colored Identically to Navbar Circular Buttons */}
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                aria-label="التواصل عبر البريد الإلكتروني"
                title="التواصل عبر البريد الإلكتروني"
                className="min-w-[44px] min-h-[44px] rounded-full border border-[#D5D1C7] bg-[#FAF7F1]/85 text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <Mail className="w-[18px] h-[18px]" strokeWidth={1.7} />
              </button>

              {settings.telegramUrl ? (
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="قناة التيليجرام الرسمية"
                  title="قناة التيليجرام الرسمية"
                  className="min-w-[44px] min-h-[44px] rounded-full border border-[#D5D1C7] bg-[#FAF7F1]/85 text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1] inline-flex items-center justify-center transition-colors"
                >
                  <Send className="w-[18px] h-[18px]" strokeWidth={1.7} />
                </a>
              ) : null}
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* Quiet Colophon Bottom Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#69665D]">
          <div>
            جميع الحقوق محفوظة © {new Date().getFullYear()} — منصة الأستاذة فاطمة حجازي «أنزله بعلمه»
          </div>
          <div className="font-ed-serif text-[14.5px] text-[#55614E] text-center sm:text-left">
            جُعل هذا الموقع وقفاً خالصاً لوجه الله تعالى ونفعاً لعموم المسلمين
          </div>
        </div>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  );
}
