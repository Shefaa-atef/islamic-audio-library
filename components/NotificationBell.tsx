"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bell, ChevronDown, X } from "lucide-react";
import type { SiteNotification } from "@/lib/types";
import { formatArabicDate } from "@/lib/format";
import { ShareMenu } from "./ShareMenu";

const SEEN_STORAGE_KEY = "fatima_seen_notifications_v1";

function toArabicDigits(input: string): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return input.replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

function formatArabicTime(timeStr?: string): string {
  if (!timeStr) return "";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? "مساءً" : "صباحاً";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${toArabicDigits(`${hour12}:${String(m).padStart(2, "0")}`)} ${period}`;
}

interface NotificationBellProps {
  /** When true, renders as an inline expandable section inside the mobile burger drawer */
  embedded?: boolean;
}

export function NotificationBell({ embedded = false }: NotificationBellProps) {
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
    if (!open || embedded) return;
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
  }, [open, embedded]);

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

  const renderNoticeList = (padXClass: string) => {
    if (notifications.length === 0) {
      return (
        <div className={`${padXClass} py-8 text-center text-[14.5px] text-[#69665D]`}>
          لا توجد إعلانات أو لقاءات في الوقت الحالي.
        </div>
      );
    }

    return (
      <div className="divide-y divide-[#E6E0D4]">
        {notifications.map((item) => {
          const isMeeting = item.type === "faith_meeting";
          const shareTitle =
            item.title ||
            (isMeeting ? "لقاء إيماني مباشر" : "إعلان من منصة الأستاذة فاطمة حجازي");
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

          const scheduleParts = [
            item.meetingDate ? formatArabicDate(item.meetingDate) : "",
            item.meetingTime ? `الساعة ${formatArabicTime(item.meetingTime)}` : "",
          ].filter(Boolean);

          return (
            <article key={item.id} className={`${padXClass} py-4`}>
              <div className="flex items-center gap-2 text-[13px]">
                <span
                  className={`font-medium ${isMeeting ? "text-[#55614E]" : "text-[#7A4254]"}`}
                >
                  {isMeeting ? "لقاء إيماني" : "إعلان"}
                </span>
                <span aria-hidden="true" className="text-[#C5B9A5]">
                  ·
                </span>
                <span className="text-[#847F74]">
                  {formatArabicDate(item.createdAt.slice(0, 10))}
                </span>
              </div>

              {item.title && (
                <h4 className="mt-1.5 font-ed-display text-[21px] font-medium text-[#2E2D28] leading-[1.45]">
                  {item.title}
                </h4>
              )}

              {isMeeting && scheduleParts.length > 0 && (
                <p className="mt-1.5 text-[14px] text-[#4E5A47] font-medium">
                  الموعد: {scheduleParts.join(" · ")}
                </p>
              )}

              {item.message && (
                <p className="mt-1.5 text-[14.5px] text-[#525048] leading-[1.8] whitespace-pre-line">
                  {item.message}
                </p>
              )}

              <div className="mt-3.5 flex flex-wrap items-center gap-4">
                {isMeeting && item.zoomUrl && (
                  <a
                    href={item.zoomUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[13.5px] font-medium transition-colors"
                  >
                    <span>حضور اللقاء</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </a>
                )}

                <div className="editorial-share-wrap">
                  <ShareMenu
                    title={shareTitle}
                    path={isMeeting && item.zoomUrl ? item.zoomUrl : "/"}
                    customText={shareCustomText}
                    label={isMeeting ? "مشاركة الدعوة" : "مشاركة"}
                    variant="button"
                    align="right"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  if (embedded) {
    return (
      <div className="text-right">
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={open}
          className="w-full min-h-[50px] flex items-center justify-between gap-3 py-2 text-[16px] font-medium text-[#2E2D28] hover:text-[#7A4254] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <Bell className="w-[17px] h-[17px] text-[#7A4254]" />
            <span>الإعلانات واللقاءات</span>
            {unreadCount > 0 && (
              <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#7A4254] text-[#FAF7F1] text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                {unreadCount.toLocaleString("ar-EG")}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#847F74] transition-transform duration-200 ${
              open ? "rotate-180 text-[#7A4254]" : ""
            }`}
          />
        </button>

        {open && (
          <div className="border-t border-[#E6E0D4] pt-1 pb-2">
            {renderNoticeList("px-1")}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="الإشعارات والإعلانات"
        aria-expanded={open}
        className={`relative w-11 h-11 rounded-full border transition-all cursor-pointer inline-flex items-center justify-center ${
          open
            ? "border-[#7A4254] bg-[#FAF7F1] text-[#7A4254]"
            : "border-[#D5D1C7] bg-[#FAF7F1]/85 text-[#55614E] hover:border-[#7A4254] hover:text-[#7A4254] hover:bg-[#FAF7F1]"
        }`}
        title="الإعلانات واللقاءات"
      >
        <Bell className="w-[18px] h-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -left-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#7A4254] text-[#FAF7F1] text-[11px] font-semibold flex items-center justify-center ring-2 ring-[#F5F1E9] tabular-nums">
            {unreadCount.toLocaleString("ar-EG")}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="الإشعارات واللقاءات الإيمانية"
          className="ed-popover-in fixed inset-x-4 top-[7.25rem] sm:inset-x-auto sm:top-auto sm:absolute sm:left-0 sm:mt-3 sm:w-[27.5rem] rounded-[18px] border border-[#D8D0C2] bg-[#FAF7F1] shadow-[0_22px_54px_rgba(46,45,40,0.13)] overflow-hidden z-50 text-right"
        >
          {/* Quiet Editorial Header — Zero Icon Clutter */}
          <div className="px-6 py-4 border-b border-[#E6E0D4] flex items-center justify-between gap-4">
            <h3 className="font-ed-display text-[22px] font-medium text-[#6E3B4C] leading-none">
              الإعلانات واللقاءات
            </h3>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق الإشعارات"
              className="w-8 h-8 rounded-full text-[#78746A] hover:text-[#7A4254] hover:bg-[#F3ECEE] transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Flat Hairline-Separated Editorial Bulletin */}
          <div className="max-h-[min(74vh,36rem)] overflow-y-auto">
            {renderNoticeList("px-6")}
          </div>
        </div>
      )}
    </div>
  );
}
