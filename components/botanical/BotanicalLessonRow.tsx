"use client";

import React from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, Download, Headphones, Image as ImageIcon, Pause, Play } from "lucide-react";
import type { Lesson, Series } from "@/lib/types";
import { useAudioPlayer } from "../AudioPlayerContext";
import { formatArabicDate, formatDuration, formatHijriDate } from "@/lib/format";
import { ShareMenu } from "../ShareMenu";

interface BotanicalLessonRowProps {
  lesson: Lesson;
  series?: Series | null;
  queue?: Lesson[];
  showDate?: boolean;
}

/**
 * Homepage lesson line. Same behaviour as LessonRow (play/pause, saved progress,
 * mark as listened, download, share); drawn as a ruled register entry.
 */
export function BotanicalLessonRow({ lesson, series, queue, showDate }: BotanicalLessonRowProps) {
  const { currentLesson, isPlaying, playLesson, progressMap, toggleLessonCompleted } = useAudioPlayer();

  const isCurrent = currentLesson?.id === lesson.id;
  const isThisPlaying = isCurrent && isPlaying;
  const progress = progressMap[lesson.id];
  const pct =
    progress && progress.duration > 0
      ? Math.min(100, Math.round((progress.time / progress.duration) * 100))
      : 0;
  const mindMaps = lesson.mindMapImages?.length ?? 0;

  return (
    <li className="bh-lesson" data-current={isCurrent ? "true" : undefined}>
      <button
        type="button"
        className="bh-play"
        onClick={() => playLesson(lesson, queue)}
        aria-pressed={isThisPlaying}
        aria-label={isThisPlaying ? `إيقاف: ${lesson.title}` : `تشغيل: ${lesson.title}`}
      >
        {isThisPlaying ? (
          <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
        ) : (
          <Play className="w-5 h-5 fill-current" style={{ marginInlineEnd: -2 }} aria-hidden="true" />
        )}
      </button>

      <div className="min-w-0">
        <div className="bh-lesson__tags">
          <span>{lesson.category}</span>
          {series && <Link href={`/series/${series.id}`}>سلسلة: {series.title}</Link>}
          {mindMaps > 0 && (
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              {mindMaps === 1 ? "خريطة ذهنية" : `${mindMaps.toLocaleString("ar-EG")} خرائط ذهنية`}
            </span>
          )}
          {progress?.completed && (
            <span className="bh-tag-done">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              تم الاستماع
            </span>
          )}
        </div>

        <Link href={`/lessons/${lesson.id}`} className="bh-lesson__title">
          {lesson.title}
        </Link>

        {lesson.description && <p className="bh-lesson__desc">{lesson.description}</p>}

        {pct > 0 && !progress?.completed && (
          <div className="bh-progress">
            <div
              className="bh-progress__track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="مقدار ما استمعت إليه"
            >
              <div className="bh-progress__fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="bh-progress__label">توقفت عند {pct.toLocaleString("ar-EG")}٪ من الدرس</div>
          </div>
        )}

        <div className="bh-lesson__foot">
          <div className="bh-lesson__facts">
            {lesson.durationSeconds > 0 && (
              <span className="bh-num">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {formatDuration(lesson.durationSeconds)}
              </span>
            )}
            <span>
              <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="bh-num">{lesson.playsCount.toLocaleString("ar-EG")}</span> استماع
            </span>
            {showDate && lesson.publishedAt && (
              <span>
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {formatHijriDate(lesson.publishedAt)} · {formatArabicDate(lesson.publishedAt)} م
              </span>
            )}
          </div>

          <div className="bh-lesson__tools">
            <button
              type="button"
              className="bh-tool"
              onClick={() => toggleLessonCompleted(lesson.id)}
              aria-pressed={Boolean(progress?.completed)}
              title={progress?.completed ? "إلغاء علامة تم الاستماع" : "تحديد الدرس كمكتمل"}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {progress?.completed ? "مكتمل" : "تم الاستماع"}
            </button>
            {lesson.audioUrl && (
              <a
                href={lesson.audioUrl}
                download
                target="_blank"
                rel="noreferrer"
                className="bh-tool"
                title="تحميل مباشر بصيغة MP3"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                تحميل
              </a>
            )}
            <ShareMenu
              title={lesson.title}
              path={`/lessons/${lesson.id}`}
              label="مشاركة"
              align="left"
              triggerClassName="bh-tool"
            />
          </div>
        </div>
      </div>
    </li>
  );
}
