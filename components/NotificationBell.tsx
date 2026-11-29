"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, X } from "lucide-react";
import type { SiteNotification } from "@/lib/types";
import { formatArabicDate } from "@/lib/format";
import { ShareMenu } from "./ShareMenu";

const SEEN_STORAGE_KEY = "fatima_seen_notifications_v1";

function formatArabicTime(timeStr?: string): string {
  if (!timeStr) return "";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? "مساءً" : "صباحاً";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

/** tone="botanical" restyles only the trigger for the homepage; default unchanged. */
export function NotificationBell({ tone = "default", showLabel = false }: { tone?: "default" | "botanical"; showLabel?: boolean } = {}) {
  const bot = tone === "botanical";
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<SiteNotification[]>([]);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setSeenIds(new Set(saved));
    } catch {
      // Ignore storage errors
    }

    fetch("/api/notifications?active=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((items) => {
        if (Array.isArray(items)) {
          const now = Date.now();
          setNotifications(
            items.filter((n: SiteNotification) => new Date(n.expiresAt).getTime() > now)
          );
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const unreadCount = notifications.filter((n) => !seenIds.has(n.id)).length;

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && notifications.length > 0) {
      const nextSeen = new Set(seenIds);
      notifications.forEach((n) => nextSeen.add(n.id));
      setSeenIds(nextSeen);
      try {
        localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify([...nextSeen]));
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="الإشعارات والإعلانات"
        aria-expanded={open}
        className={
          bot
            ? "bh-menu-btn relative cursor-pointer"
            : "relative p-2.5 rounded-xl border border-[#EAD5E1] bg-white/90 hover:bg-[#FAF3F6] hover:border-[#8E3A7A]/60 text-[#8E3A7A] transition-all cursor-pointer shadow-2xs"
        }
        title="الإشعارات واللقاءات الإيمانية"
      >
        <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
        {showLabel && <span>الإشعارات والإعلانات</span>}
        {unreadCount > 0 && (
          <span
            className={
              bot
                ? "absolute -top-1 -left-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#8C3A50] text-white text-[11px] font-semibold flex items-center justify-center ring-2 ring-[#F4EFE4]"
                : "absolute -top-1.5 -left-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#8E3A7A] text-white text-[10px] font-bold flex items-center justify-center shadow-xs ring-2 ring-[#FAF3F6] animate-pulse"
            }
          >
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div role="region" aria-label="الإشعارات واللقاءات الإيمانية" className="bh-notification-panel absolute left-0 mt-2.5 w-[min(92vw,24rem)] rounded-2xl border border-[#EAD5E1] bg-white shadow-[0_18px_48px_rgba(43,22,38,0.16)] overflow-hidden z-50 text-right">
          {/* Header */}
          <div className="bh-notice-head px-4 py-3 bg-gradient-to-l from-[#FAF3F6] to-[#EBF4EE]/70 border-b border-[#EAD5E1] flex items-center justify-between gap-2">
            <h2 className="notice-heading">الإشعارات واللقاءات الإيمانية</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق الإشعارات"
              className="p-1 rounded-lg text-[#6E4E65] hover:text-[#8E3A7A] hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body with clear visible divider line between notifications */}
          <div className="bh-notice-list max-h-[28rem] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs sm:text-sm text-[#6E4E65]">
                لا توجد إعلانات أو لقاءات نشطة في الوقت الحالي.
              </div>
            ) : (
              notifications.map((item) => {
                const isMeeting = item.type === "faith_meeting";
                const shareTitle = item.title || (isMeeting ? "لقاء إيماني مباشر" : "إعلان من منصة الأستاذة فاطمة حجازي");
                const shareCustomText = isMeeting
                  ? [
                      `دعوة لحضور لقاء إيماني: ${shareTitle}`,
                      item.meetingDate ? `التاريخ: ${formatArabicDate(item.meetingDate)}` : "",
                      item.meetingTime ? `الوقت: ${formatArabicTime(item.meetingTime)}` : "",
                      item.message || "",
                      "منصة الأستاذة فاطمة حجازي «أنزله بعلمه»",
                    ]
                      .filter(Boolean)
                      .join("\n")
                  : `${shareTitle}${item.message ? `\n${item.message}` : ""}\nمنصة الأستاذة فاطمة حجازي «أنزله بعلمه»`;

                return (
                  <article className="notice-entry" key={item.id}>
                    <div className="notice-byline">
                      <span>{isMeeting ? "لقاء إيماني" : "إعلان"}</span>
                      {!isMeeting && (
                        <time dateTime={item.createdAt}>نُشر في {formatArabicDate(item.createdAt.slice(0, 10))}</time>
                      )}
                    </div>
                    {item.title && <h3>{item.title}</h3>}
                    {isMeeting && (item.meetingDate || item.meetingTime) && (
                      <div className="notice-schedule">
                        <strong>موعد اللقاء</strong>
                        {item.meetingDate && <time dateTime={item.meetingDate}>{formatArabicDate(item.meetingDate)}</time>}
                        {item.meetingDate && item.meetingTime && <span aria-hidden="true">·</span>}
                        {item.meetingTime && <bdi>{formatArabicTime(item.meetingTime)}</bdi>}
                      </div>
                    )}
                    {item.message && <p className="notice-message">{item.message}</p>}
                    <div className="notice-actions">
                      {isMeeting && item.zoomUrl && (
                        <a href={item.zoomUrl} target="_blank" rel="noreferrer">الانضمام عبر Zoom</a>
                      )}
                      <ShareMenu
                        title={shareTitle}
                        path={isMeeting && item.zoomUrl ? item.zoomUrl : "/"}
                        customText={shareCustomText}
                        label={isMeeting ? "مشاركة اللقاء" : "مشاركة الإعلان"}
                        triggerClassName="notice-share"
                        variant="button"
                        inline
                      />
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
