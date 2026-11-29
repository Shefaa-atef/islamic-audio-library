"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Headphones,
  Image as ImageIcon,
  Pause,
  Play,
} from "lucide-react";
import type { Lesson, Series } from "@/lib/types";
import { useAudioPlayer } from "@/components/AudioPlayerContext";
import { formatArabicDate, formatDuration, formatHijriDate } from "@/lib/format";
import { ShareMenu } from "@/components/ShareMenu";

interface EditorialLessonRowProps {
  lesson: Lesson;
  series?: Series | null;
  queue?: Lesson[];
  indexNumber?: number;
  showDate?: boolean;
  featured?: boolean;
}

export function EditorialLessonRow({
  lesson,
  series,
  queue,
  indexNumber,
  showDate,
  featured = false,
}: EditorialLessonRowProps) {
  const { currentLesson, isPlaying, playLesson, progressMap, toggleLessonCompleted } =
    useAudioPlayer();

  const isCurrent = currentLesson?.id === lesson.id;
  const isThisPlaying = isCurrent && isPlaying;
  const progress = progressMap[lesson.id];
  const pct =
    progress && progress.duration > 0
      ? Math.min(100, Math.round((progress.time / progress.duration) * 100))
      : 0;

  const isQuranCategory =
    lesson.category.includes("تفسير") || lesson.category.includes("قرآن");

  // Featured Spotlight Card for Latest Lesson (#1 on page 1)
  if (featured) {
    return (
      <article
        className={`relative transition-colors rounded-[22px] p-6 sm:p-8 lg:p-9 border border-[#DCD6C9] ${
          isCurrent ? "bg-[#F4E9EC]/80 border-[#C799A3]" : "bg-[#FAF7F1]/90"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5 min-w-0 flex-1">
            {/* Large 56×56px Play Medallion */}
            <button
              type="button"
              data-cursor="listen"
              onClick={() => playLesson(lesson, queue)}
              aria-label={isThisPlaying ? `إيقاف درس ${lesson.title}` : `تشغيل درس ${lesson.title}`}
              className="shrink-0 mt-1 w-14 h-14 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] flex items-center justify-center transition-all cursor-pointer ring-1 ring-offset-4 ring-offset-[#FAF7F1] ring-[#C799A3]/80"
            >
              {isThisPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current mr-[-2px]" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] mb-1.5">
                <span className="font-semibold text-[#7A4254]">أحدث درس مضاف</span>
                <span aria-hidden="true" className="text-[#C5C0B4]">
                  ·
                </span>
                <span className={isQuranCategory ? "text-[#55614E] font-medium" : "text-[#57554D]"}>
                  {lesson.category}
                </span>
                {series && (
                  <>
                    <span aria-hidden="true" className="text-[#C5C0B4]">
                      ·
                    </span>
                    <Link
                      href={`/series/${series.id}`}
                      className="text-[#57554D] hover:text-[#7A4254] transition-colors truncate"
                    >
                      {series.title}
                    </Link>
                  </>
                )}
                {lesson.mindMapImages && lesson.mindMapImages.length > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#C5C0B4]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#55614E]">
                      <ImageIcon className="w-3.5 h-3.5" />
                      {lesson.mindMapImages.length === 1
                        ? "خريطة ذهنية"
                        : `${lesson.mindMapImages.length} خرائط ذهنية`}
                    </span>
                  </>
                )}
              </div>

              <h3 className="font-ed-serif text-[23px] sm:text-[28px] font-medium text-[#2E2D28] leading-[1.35]">
                <Link href={`/lessons/${lesson.id}`} className="hover:text-[#7A4254] transition-colors">
                  {lesson.title}
                </Link>
              </h3>

              {lesson.description && (
                <p className="mt-2 text-[15px] text-[#57554D] line-clamp-2 leading-[1.8]">
                  {lesson.description}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#69665D]">
                {lesson.durationSeconds > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-[#57554D]">
                    <Clock className="w-3.5 h-3.5 text-[#7A4254]" />
                    <span>{formatDuration(lesson.durationSeconds)}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-[#95A188]" />
                  <span>{lesson.playsCount.toLocaleString("ar-EG")} استماع</span>
                </span>
                {showDate && lesson.publishedAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#95A188]" />
                    <span>{formatHijriDate(lesson.publishedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatArabicDate(lesson.publishedAt)} م</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Clean Borderless Editorial Actions */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 shrink-0 lg:border-r lg:border-[#E2DDD2] lg:pr-5">
            <button
              type="button"
              onClick={() => toggleLessonCompleted(lesson.id)}
              title={progress?.completed ? "إلغاء علامة تم الاستماع" : "تحديد الدرس كمكتمل"}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                progress?.completed
                  ? "text-[#55614E] font-semibold bg-[#E4E7DE]/70"
                  : "text-[#69665D] hover:text-[#55614E] hover:bg-[#E4E7DE]/45"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{progress?.completed ? "مكتمل" : "تم الاستماع"}</span>
            </button>

            {lesson.audioUrl && (
              <a
                href={lesson.audioUrl}
                download
                target="_blank"
                rel="noreferrer"
                className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-[#69665D] hover:text-[#7A4254] hover:bg-[#EFE2E5]/45 transition-colors"
                title="تحميل مباشر بصيغة MP3"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>تحميل</span>
              </a>
            )}

            <div className="editorial-share-wrap inline-flex items-center">
              <ShareMenu
                title={lesson.title}
                path={`/lessons/${lesson.id}`}
                label="مشاركة"
                variant="subtle"
                align="left"
              />
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Calm, Un-cluttered Horizontal Editorial Archive Row (Zero Box/Pill Noise!)
  return (
    <article
      className={`group relative transition-colors py-5 sm:py-6 px-2 sm:px-3 ${
        isCurrent
          ? "bg-[#EFE2E5]/45 border-r-2 border-r-[#7A4254]"
          : "hover:bg-[#FAF7F1]/70"
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
        {/* Right Side: Numeral + Play Circle + Title & Single Clean Metadata Line */}
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-5 min-w-0 flex-1">
          {indexNumber !== undefined && (
            <span className="hidden sm:inline-block font-ed-serif text-[16px] text-[#9A8A72] w-6 shrink-0 text-center">
              {indexNumber.toLocaleString("ar-EG", { minimumIntegerDigits: 2 })}
            </span>
          )}

          <button
            type="button"
            data-cursor="listen"
            onClick={() => playLesson(lesson, queue)}
            aria-label={isThisPlaying ? `إيقاف درس ${lesson.title}` : `تشغيل درس ${lesson.title}`}
            className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
              isCurrent
                ? "bg-[#7A4254] border-[#7A4254] text-[#FAF7F1]"
                : "bg-[#FAF7F1] border-[#CFCAC0] text-[#7A4254] group-hover:bg-[#7A4254] group-hover:border-[#7A4254] group-hover:text-[#FAF7F1]"
            }`}
          >
            {isThisPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current mr-[-2px]" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <h3 className="font-ed-serif text-[20px] sm:text-[22px] font-medium text-[#2E2D28] leading-[1.35]">
              <Link
                href={`/lessons/${lesson.id}`}
                className="hover:text-[#7A4254] transition-colors"
              >
                {lesson.title}
              </Link>
            </h3>

            {/* Single quiet inline metadata line */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#69665D]">
              <span className={isQuranCategory ? "text-[#55614E] font-medium" : "text-[#7A4254] font-medium"}>
                {lesson.category}
              </span>

              {series && (
                <>
                  <span aria-hidden="true" className="text-[#C5C0B4]">
                    ·
                  </span>
                  <Link
                    href={`/series/${series.id}`}
                    className="hover:text-[#7A4254] transition-colors truncate max-w-[200px]"
                  >
                    {series.title}
                  </Link>
                </>
              )}

              {lesson.durationSeconds > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#C5C0B4]">
                    ·
                  </span>
                  <span>{formatDuration(lesson.durationSeconds)}</span>
                </>
              )}

              {showDate && lesson.publishedAt && (
                <>
                  <span aria-hidden="true" className="text-[#C5C0B4]">
                    ·
                  </span>
                  <span>{formatHijriDate(lesson.publishedAt)}</span>
                </>
              )}

              <span aria-hidden="true" className="text-[#C5C0B4]">
                ·
              </span>
              <span>{lesson.playsCount.toLocaleString("ar-EG")} استماع</span>

              {lesson.mindMapImages && lesson.mindMapImages.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#C5C0B4]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#55614E]">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {lesson.mindMapImages.length === 1
                      ? "خريطة ذهنية"
                      : `${lesson.mindMapImages.length} خرائط`}
                  </span>
                </>
              )}
            </div>

            {pct > 0 && !progress?.completed && (
              <div className="mt-2 max-w-[220px]">
                <div className="h-[2.5px] bg-[#DDD8CE] overflow-hidden">
                  <div className="h-full bg-[#7A4254]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Left Side: Whisper-Clean Borderless Editorial Actions (Zero Pill Clutter!) */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 pr-[58px] sm:pr-[88px] lg:pr-0">
          <button
            type="button"
            onClick={() => toggleLessonCompleted(lesson.id)}
            title={progress?.completed ? "إلغاء علامة تم الاستماع" : "تحديد الدرس كمكتمل"}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer ${
              progress?.completed
                ? "text-[#55614E] font-semibold bg-[#E4E7DE]/65"
                : "text-[#69665D] hover:text-[#55614E] hover:bg-[#E4E7DE]/45"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{progress?.completed ? "مكتمل" : "تم الاستماع"}</span>
          </button>

          {lesson.audioUrl && (
            <a
              href={lesson.audioUrl}
              download
              target="_blank"
              rel="noreferrer"
              className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium text-[#69665D] hover:text-[#7A4254] hover:bg-[#EFE2E5]/45 transition-colors"
              title="تحميل مباشر بصيغة MP3"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>تحميل</span>
            </a>
          )}

          <div className="editorial-share-wrap inline-flex items-center">
            <ShareMenu
              title={lesson.title}
              path={`/lessons/${lesson.id}`}
              label="مشاركة"
              variant="subtle"
              align="left"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
