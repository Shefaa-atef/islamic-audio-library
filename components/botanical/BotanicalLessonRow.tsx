"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Download, Headphones, Image as ImageIcon, Pause, Play } from "lucide-react";
import type { Lesson, Series } from "@/lib/types";
import { useAudioPlayer } from "../AudioPlayerContext";
import { formatArabicDate, formatDuration } from "@/lib/format";
import { ShareMenu } from "../ShareMenu";

interface BotanicalLessonRowProps {
  lesson: Lesson;
  series?: Series | null;
  /** Full path, e.g. "في رحاب القرآن › سورة البقرة"; falls back to the series title. */
  seriesPath?: string;
  queue?: Lesson[];
  showDate?: boolean;
}

/** Hijri date split into day, month and year, set like a diary entry. */
function hijriParts(dateStr: string) {
  const d = new Date(dateStr);
  if (!dateStr || Number.isNaN(d.getTime())) return null;
  try {
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", o).format(d);
    return { day: f({ day: "numeric" }), month: f({ month: "long" }), year: f({ year: "numeric" }) };
  } catch {
    return null;
  }
}

/**
 * Homepage lesson entry. Same behaviour as LessonRow (play/pause, saved progress,
 * mark as listened, download, share). Reading order: play → title → where it
 * belongs → details; the date sits apart like an entry in a diary.
 */
export function BotanicalLessonRow({ lesson, series, seriesPath, queue, showDate }: BotanicalLessonRowProps) {
  const { currentLesson, isPlaying, playLesson, progressMap, toggleLessonCompleted } = useAudioPlayer();

  const isCurrent = currentLesson?.id === lesson.id;
  const isThisPlaying = isCurrent && isPlaying;
  const progress = progressMap[lesson.id];
  const pct =
    progress && progress.duration > 0
      ? Math.min(100, Math.round((progress.time / progress.duration) * 100))
      : 0;
  const mindMaps = lesson.mindMapImages?.length ?? 0;
  const date = showDate && lesson.publishedAt ? hijriParts(lesson.publishedAt) : null;
  const plays = lesson.playsCount.toLocaleString("ar-EG");

  return (
    <li className="bh-entry-l" data-current={isCurrent ? "true" : undefined}>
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

      <div className="bh-entry-l__main">
        <Link href={`/lessons/${lesson.id}`} className="bh-entry-l__title">
          {lesson.title}
        </Link>

        <div className="bh-entry-l__where">
          {series ? (
            <Link href={`/series/${series.id}`}>{seriesPath || series.title}</Link>
          ) : (
            <span>درس مفرد</span>
          )}
          <span className="bh-entry-l__cat">{lesson.category}</span>
        </div>

        {lesson.description && <p className="bh-entry-l__desc">{lesson.description}</p>}

        {pct > 0 && !progress?.completed && (
          <div className="bh-entry-l__progress">
            <div
              className="bh-entry-l__track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="مقدار ما استمعت إليه"
            >
              <div className="bh-entry-l__fill" style={{ width: `${pct}%` }} />
            </div>
            <span>توقفت عند {pct.toLocaleString("ar-EG")}٪</span>
          </div>
        )}

        <div className="bh-entry-l__foot">
          <div className="bh-entry-l__facts">
            {lesson.durationSeconds > 0 && (
              <span className="bh-num">
                <Clock aria-hidden="true" />
                {formatDuration(lesson.durationSeconds)}
              </span>
            )}
            <span>
              <Headphones aria-hidden="true" />
              {plays} استماع
            </span>
            {mindMaps > 0 && (
              <span>
                <ImageIcon aria-hidden="true" />
                {mindMaps === 1 ? "خريطة ذهنية" : `${mindMaps.toLocaleString("ar-EG")} خرائط ذهنية`}
              </span>
            )}
            {date && (
              <span className="bh-entry-l__date-inline">
                {date.day} {date.month} {date.year}
              </span>
            )}
          </div>

          <div className="bh-entry-l__tools">
            <button
              type="button"
              className="bh-tool"
              onClick={() => toggleLessonCompleted(lesson.id)}
              aria-pressed={Boolean(progress?.completed)}
              title={progress?.completed ? "إلغاء علامة تم الاستماع" : "تحديد الدرس كمكتمل"}
            >
              <CheckCircle2 aria-hidden="true" />
              {progress?.completed ? "استمعتُ إليه" : "تم الاستماع"}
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
                <Download aria-hidden="true" />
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

      {date && (
        <time className="bh-diary" dateTime={lesson.publishedAt} title={`${formatArabicDate(lesson.publishedAt)} م`}>
          <span className="bh-diary__day">{date.day}</span>
          <span className="bh-diary__month">{date.month}</span>
          <span className="bh-diary__year">{date.year}</span>
        </time>
      )}
    </li>
  );
}
