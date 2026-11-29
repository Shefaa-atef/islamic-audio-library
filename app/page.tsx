"use client";

import React, { useEffect, useState } from "react";
import type { DatabasePayload } from "@/lib/types";
import { EditorialNavbar } from "@/components/editorial/EditorialNavbar";
import { EditorialHomeClient } from "@/components/editorial/EditorialHomeClient";
import { EditorialFooter } from "@/components/editorial/EditorialFooter";
import fallbackData from "@/data/db.json";
import "./editorial-home.css";

export default function HomePage() {
  const [data, setData] = useState<DatabasePayload>(
    fallbackData as unknown as DatabasePayload
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.documentElement.dataset.editorialHome = "true";
    return () => {
      delete document.documentElement.dataset.editorialHome;
    };
  }, []);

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
    <div className="editorial-root min-h-screen flex flex-col">
      <EditorialNavbar
        data={data}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <EditorialHomeClient data={data} searchQuery={searchQuery} />
      <EditorialFooter settings={data.settings} />
    </div>
  );
}
