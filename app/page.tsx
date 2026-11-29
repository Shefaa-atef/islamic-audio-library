"use client";

import React, { useEffect, useState } from "react";
import type { DatabasePayload } from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeLibraryClient } from "@/components/HomeLibraryClient";
import fallbackData from "@/data/db.json";
import "@/components/botanical/botanical-home.css";
import "@/components/botanical/botanical-sections.css";
import "@/components/botanical/botanical-lessons.css";

export default function HomePage() {
  const [data, setData] = useState<DatabasePayload>(fallbackData as unknown as DatabasePayload);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    fetch("/api/data", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => {
        if (fresh && fresh.settings) {
          setData(fresh as DatabasePayload);
        }
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="bh-page flex-1 flex flex-col">
      <Navbar siteName={data.settings.siteName} variant="botanical" onSearchClick={() => setSearchOpen(true)} />
      <HomeLibraryClient data={data} searchOpen={searchOpen} onSearchClose={() => setSearchOpen(false)} />
      <Footer settings={data.settings} variant="botanical" />
    </div>
  );
}
