import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="editorial-root editorial-paper-canvas min-h-screen flex items-center justify-center px-5 py-16">
      <div className="relative max-w-lg w-full rounded-[22px] bg-[#FAF7F1]/92 border border-[#D8D0C2] p-3 text-center">
        <div className="rounded-[14px] border border-[#C5AE87]/45 px-7 sm:px-10 py-12">
          <div className="text-[13px] font-medium text-[#55614E]">٤٠٤</div>
          <h1 className="mt-2 font-ed-display text-[34px] sm:text-[42px] font-normal text-[#6E3B4C] leading-[1.2]">
            الصفحة غير موجودة
          </h1>
          <p className="mt-3 text-[15.5px] text-[#57554D] leading-[1.85]">
            عذراً، لم نتمكن من العثور على الدرس أو السلسلة التي تبحثين عنها.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#7A4254] hover:bg-[#5E2F3F] text-[#FAF7F1] text-[14.5px] font-medium transition-all ring-1 ring-[#C799A3]/80 ring-offset-4 ring-offset-[#FAF7F1] hover:ring-[#7A4254]"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة إلى المكتبة الرئيسية</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
