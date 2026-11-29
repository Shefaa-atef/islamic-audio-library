"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail, Send, X, AlertCircle } from "lucide-react";

const CONTACT_CATEGORIES = [
  "الإبلاغ عن مشكلة",
  "اقتراح وتطوير",
  "طلب درس أو سلسلة علمية",
  "إبلاغ عن رابط صوتي لا يعمل",
  "استفسار عام",
] as const;

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [category, setCategory] = useState<string>(CONTACT_CATEGORIES[0]);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    emailSent: boolean;
    mailtoUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const resetAndClose = () => {
    setError(null);
    setResult(null);
    setSenderName("");
    setSenderEmail("");
    setMessage("");
    setCategory(CONTACT_CATEGORIES[0]);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!senderEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setError("يرجى إدخال بريد إلكتروني صحيح حتى نتمكن من الرد عليك.");
      return;
    }
    if (!message.trim() || message.trim().length < 5) {
      setError("يرجى كتابة تفاصيل رسالتك قبل الإرسال.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          senderName: senderName.trim(),
          senderEmail: senderEmail.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إرسال الرسالة، يرجى المحاولة مرة أخرى.");
        return;
      }

      const subject = encodeURIComponent(`[${category}] رسالة من ${senderName.trim() || senderEmail.trim()}`);
      const body = encodeURIComponent(
        `نوع الرسالة: ${category}\nالاسم: ${senderName.trim() || "غير محدد"}\nالبريد الإلكتروني للرد: ${senderEmail.trim()}\n\nالرسالة:\n${message.trim()}`
      );
      setResult({
        emailSent: Boolean(data.emailSent),
        mailtoUrl: `mailto:support@fatimahijazi.com?subject=${subject}&body=${body}`,
      });
    } catch {
      setError("حدث خطأ في الاتصال بالخادم، يرجى المحاولة لاحقاً.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E2D28]/45 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="w-full max-w-lg rounded-[22px] bg-[#FAF7F1] border border-[#D8D0C2] p-2.5 shadow-[0_24px_60px_rgba(46,45,40,0.22)]">
        <div className="rounded-[14px] border border-[#C5AE87]/45 overflow-hidden">
          {/* Header */}
          <div className="bg-[#F5F1E9]/80 px-6 py-5 border-b border-[#E5E0D5] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#EFE2E5]/80 border border-[#DFC9CE] text-[#7A4254] flex items-center justify-center shrink-0">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3
                  id="contact-dialog-title"
                  className="font-ed-display text-[24px] font-medium text-[#6E3B4C] leading-tight"
                >
                  تواصل معنا
                </h3>
                <p className="text-xs text-[#57554D] mt-0.5">
                  يسعدنا استقبال مقترحاتكم وملاحظاتكم على{" "}
                  <span dir="ltr" className="font-medium text-[#55614E]">
                    support@fatimahijazi.com
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              aria-label="إغلاق النافذة"
              className="w-9 h-9 rounded-full text-[#69665D] hover:text-[#7A4254] hover:bg-[#EFE2E5]/60 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {result ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#E5EAE0] border border-[#CBD3C4] text-[#55614E] flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-ed-display text-[22px] font-medium text-[#2E2D28]">
                    تم استلام رسالتك بنجاح!
                  </h4>
                  <p className="text-xs sm:text-sm text-[#57554D] mt-1.5 leading-relaxed">
                    {result.emailSent
                      ? "تم إرسال رسالتك إلى فريق الدعم (support@fatimahijazi.com)، وسيتم الرد على بريدك الإلكتروني الشخصي قريباً بإذن الله."
                      : "تم حفظ رسالتك في نظام المنصة بنجاح، ويمكنك أيضاً فتحها مباشرة عبر بريدك الإلكتروني لإرسال نسخة فورية لفريق الدعم."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  {!result.emailSent && result.mailtoUrl && (
                    <a
                      href={result.mailtoUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E5EAE0] hover:bg-[#D8E0D1] border border-[#CBD3C4] text-[#44503E] text-xs sm:text-sm font-medium transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>إرسال عبر برنامج البريد</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-6 py-2.5 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-[#DFC2C7] bg-[#F7E8EA] px-3.5 py-2.5 text-xs sm:text-sm text-[#7A2F3B] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-category"
                    className="block text-xs font-medium text-[#2E2D28] mb-1.5"
                  >
                    نوع الرسالة *
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D0C2] bg-[#F5F1E9]/60 text-sm text-[#2E2D28] focus:bg-[#FAF7F1] focus:outline-none focus:border-[#7A4254] transition-all"
                  >
                    {CONTACT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#2E2D28] mb-1.5"
                    >
                      الاسم (اختياري)
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="الاسم الكريم"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D0C2] bg-[#F5F1E9]/60 text-sm text-[#2E2D28] placeholder:text-[#868176] focus:bg-[#FAF7F1] focus:outline-none focus:border-[#7A4254] transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#2E2D28] mb-1.5"
                    >
                      بريدك الإلكتروني (للرد عليك) *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      dir="ltr"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D0C2] bg-[#F5F1E9]/60 text-sm text-left text-[#2E2D28] placeholder:text-[#868176] focus:bg-[#FAF7F1] focus:outline-none focus:border-[#7A4254] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#2E2D28] mb-1.5"
                  >
                    نص الرسالة *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اكتب تفاصيل المشكلة أو الاقتراح أو الاستفسار هنا بكل وضوح..."
                    className="w-full px-3.5 py-3 rounded-xl border border-[#D8D0C2] bg-[#F5F1E9]/60 text-sm text-[#2E2D28] placeholder:text-[#868176] leading-relaxed focus:bg-[#FAF7F1] focus:outline-none focus:border-[#7A4254] transition-all resize-y"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-5 py-2.5 rounded-full border border-[#D5D1C7] bg-[#FAF7F1] text-xs sm:text-sm font-medium text-[#57554D] hover:border-[#7A4254] hover:text-[#7A4254] transition-colors cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-xs sm:text-sm font-medium transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>{submitting ? "جارٍ الإرسال..." : "إرسال الرسالة"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
