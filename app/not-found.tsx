import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bh-page bh-paper min-h-screen flex items-center justify-center px-5 py-16">
      <div className="bh-plate max-w-lg w-full text-center">
        <div className="text-sm font-medium text-[#3b5442]">٤٠٤</div>
        <h1
          className="mt-2 text-4xl sm:text-5xl font-normal text-[#8c3a50] leading-tight"
          style={{ fontFamily: '"Anzalahu Thulth Web", "Markazi Text", serif' }}
        >
          الصفحة غير موجودة
        </h1>
        <p className="mt-3 text-lg text-[#4c5a4d] leading-relaxed" style={{ fontFamily: '"Markazi Text", serif' }}>
          عذراً، لم نتمكن من العثور على الدرس أو السلسلة التي تبحث عنها.
        </p>
        <div className="mt-7">
          <Link href="/" className="bh-btn bh-btn--primary bh-btn--sm">
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى المكتبة الرئيسية</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
