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
}

export function EditorialLessonRow({
  lesson,
  series,
  queue,
  indexNumber,
  showDate,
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

  return (
    <article
      className={`group relative transition-colors py-6 sm:py-7 px-2 sm:px-4 ${
        isCurrent
          ? "bg-[#EFE2E5]/45 border-r-2 border-r-[#7A4254]"
          : "hover:bg-[#FAF7F1]/75"
      }`}
    >
      <div className="flex items-start gap-4 sm:gap-6">
        {/* Generous 48×48px Hairline / Faded-Berry Play Circle */}
        <button
          type="button"
          onClick={() => playLesson(lesson, queue)}
          aria-label={isThisPlaying ? `إيقاف درس ${lesson.title}` : `تشغيل درس ${lesson.title}`}
          className={`shrink-0 mt-1 w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
            isCurrent
              ? "bg-[#7A4254] border-[#7A4254] text-[#FAF7F1] shadow-[0_4px_14px_rgba(122,66,84,0.22)]"
              : "bg-[#FAF7F1] border-[#C9C4B8] text-[#7A4254] group-hover:bg-[#7A4254] group-hover:border-[#7A4254] group-hover:text-[#FAF7F1]"
          }`}
        >
          {isThisPlaying ? (
            <Pause className="w-[18px] h-[18px] fill-current" />
          ) : (
            <Play className="w-[18px] h-[18px] fill-current mr-[-2px]" />
          )}
        </button>

        {/* Clean Literary Content Column */}
        <div className="min-w-0 flex-1">
          {/* Quiet Top Eyebrow Line */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] mb-1.5">
            {indexNumber !== undefined && (
              <span className="font-ed-serif text-[15px] text-[#9A8A72] font-medium">
                {indexNumber.toLocaleString("ar-EG", { minimumIntegerDigits: 2 })}
              </span>
            )}
            <span
              className={`font-medium ${
                isQuranCategory ? "text-[#55614E]" : "text-[#7A4254]"
              }`}
            >
              {lesson.category}
            </span>

            {series && (
              <>
                <span aria-hidden="true" className="text-[#C5C0B4]">
                  ·
                </span>
                <Link
                  href={`/series/${series.id}`}
                  className="text-[#57554D] hover:text-[#7A4254] transition-colors truncate max-w-[260px]"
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

            {progress?.completed && (
              <>
                <span aria-hidden="true" className="text-[#C5C0B4]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#55614E] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  تم الاستماع
                </span>
              </>
            )}
          </div>

          {/* Spacious, Scannable Editorial Lesson Title */}
          <h3 className="font-ed-serif text-[21px] sm:text-[24px] font-semibold text-[#2E2D28] leading-[1.45]">
            <Link
              href={`/lessons/${lesson.id}`}
              className="hover:text-[#7A4254] transition-colors"
            >
              {lesson.title}
            </Link>
          </h3>

          {lesson.description && (
            <p className="mt-1.5 text-[15px] text-[#57554D] line-clamp-2 leading-[1.8]">
              {lesson.description}
            </p>
          )}

          {/* Subtle Hairline Listening Progress */}
          {pct > 0 && !progress?.completed && (
            <div className="mt-3 max-w-xs">
              <div className="h-[3px] bg-[#DDD8CE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7A4254] transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-1 text-[12px] text-[#69665D]">توقفتِ عند {pct}% من الدرس</div>
            </div>
          )}

          {/* Bottom Metadata & Calm Hairline Pill Actions */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 text-[13px] text-[#69665D]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {lesson.durationSeconds > 0 && (
                <span className="inline-flex items-center gap-1.5 text-[#57554D]">
                  <Clock className="w-3.5 h-3.5 text-[#7A4254]" />
                  <span>{formatDuration(lesson.durationSeconds)}</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5 text-[#95A188] shrink-0" />
                <span>{lesson.playsCount.toLocaleString("ar-EG")} استماع</span>
              </span>

              {showDate && lesson.publishedAt && (
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#95A188] shrink-0" />
                  <span>{formatHijriDate(lesson.publishedAt)}</span>
                  <span aria-hidden="true" className="text-[#C5C0B4]">
                    ·
                  </span>
                  <span>{formatArabicDate(lesson.publishedAt)} م</span>
                </span>
              )}
            </div>

            {/* Clean Hairline Pill Controls (Guaranteed single crisp row on 390px mobile & desktop) */}
            <div className="flex flex-wrap items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => toggleLessonCompleted(lesson.id)}
                title={progress?.completed ? "إلغاء علامة تم الاستماع" : "تحديد الدرس كمكتمل"}
                className={`min-h-[38px] inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-full border text-[11.5px] sm:text-[13px] font-medium transition-colors cursor-pointer ${
                  progress?.completed
                    ? "bg-[#55614E] border-[#55614E] text-[#FAF7F1]"
                    : "border-[#D6D1C6] text-[#55614E] hover:border-[#55614E] hover:bg-[#E4E7DE]/55"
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
                  className="min-h-[38px] inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-full border border-[#D6D1C6] text-[#7A4254] hover:border-[#7A4254] hover:bg-[#EFE2E5]/55 text-[11.5px] sm:text-[13px] font-medium transition-colors"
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
        </div>
      </div>
    </article>
  );
}
