"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Headphones, Lock, Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="editorial-root editorial-paper-canvas min-h-screen flex items-center justify-center px-5 py-12">
      <div className="relative w-full max-w-md rounded-[22px] bg-[#FAF7F1]/95 border border-[#D8D0C2] p-2.5 sm:p-3 shadow-[0_18px_48px_rgba(46,45,40,0.08)]">
        <div className="rounded-[14px] border border-[#C5AE87]/45 overflow-hidden">
          <div className="bg-[#EFE2E4]/65 border-b border-[#DFCFD2] px-7 py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FAF7F1] border border-[#D5C3C7] text-[#7A4254] mx-auto flex items-center justify-center mb-3.5">
              <Headphones className="w-5 h-5" />
            </div>
            <h1 className="font-ed-display text-[28px] font-medium text-[#6E3B4C]">
              لوحة تحكم المكتبة الصوتية
            </h1>
            <p className="text-[13px] text-[#57554D] mt-1">
              تسجيل الدخول لإدارة الدروس والسلاسل
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-5">
            {error && (
              <div className="rounded-xl bg-[#F7E8EA] border border-[#DFC2C7] text-[#7A2F3B] px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#2E2D28] mb-1.5">
                اسم المستخدم
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-[#D8D0C2] bg-[#F5F1E9]/65 focus:bg-[#FAF7F1] focus:outline-none focus:border-[#7A4254] text-left transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2E2D28] mb-1.5">
                كلمة المرور
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-[#D8D0C2] bg-[#F5F1E9]/65 focus:bg-[#FAF7F1] focus:outline-none focus:border-[#7A4254] text-left transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] py-3 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>دخول إلى لوحة التحكم</span>
            </button>

            <div className="text-center pt-1">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm text-[#55614E] hover:text-[#7A4254] transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة إلى الموقع</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
