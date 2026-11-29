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
    <div className="bh-page bh-paper min-h-screen flex items-center justify-center px-5 py-12">
      <div className="bh-plate w-full max-w-md !p-0 overflow-hidden">
        <div className="bg-[#e8ecdf]/90 border-b border-[#b4bea6] p-7 text-center relative z-10">
          <div className="w-12 h-12 rounded-[3px] border border-[#3b5442] bg-[#f4efe4] text-[#8c3a50] mx-auto flex items-center justify-center mb-3">
            <Headphones className="w-6 h-6" />
          </div>
          <h1
            className="text-3xl font-bold text-[#1e2a22]"
            style={{ fontFamily: '"Markazi Text", "Amiri", serif' }}
          >
            لوحة تحكم المكتبة الصوتية
          </h1>
          <p className="text-xs text-[#4c5a4d] mt-1">تسجيل الدخول لإدارة الدروس والسلاسل</p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5 relative z-10">
          {error && (
            <div className="border border-[#d9a7ac] bg-[#f8ecea] text-[#8c3a50] px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#1e2a22] mb-1.5">
              اسم المستخدم
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-[3px] border border-[#b4bea6] bg-[#ece5d6]/55 focus:bg-[#f4efe4] focus:outline-none focus:border-[#8c3a50] text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e2a22] mb-1.5">
              كلمة المرور
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-[3px] border border-[#b4bea6] bg-[#ece5d6]/55 focus:bg-[#f4efe4] focus:outline-none focus:border-[#8c3a50] text-left"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bh-btn bh-btn--primary w-full"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>دخول إلى لوحة التحكم</span>
          </button>

          <div className="text-center pt-1">
            <Link href="/" className="bh-link text-sm">
              <ArrowRight className="w-4 h-4" />
              <span>العودة إلى الموقع</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
