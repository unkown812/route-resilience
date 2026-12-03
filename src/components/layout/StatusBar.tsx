"use client";

import React from "react";
import { useAppStore } from "@/store/useAppStore";

export default function StatusBar() {
  const { selectedDataset } = useAppStore();

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between gap-4 border-t border-border bg-surface px-4 font-mono text-[10px] text-muted select-none print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <span>EPSG:4326</span>
        <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
        <span className="hidden truncate uppercase sm:block">
          {selectedDataset.replace(/_/g, " ")}
        </span>
      </div>

      <div className="hidden items-center gap-3 md:flex">
        <span>Static demo</span>
        <span className="h-3 w-px bg-border" aria-hidden="true" />
        <span>No live sync</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />
          Mock API
        </span>
        <span className="hidden sm:inline">v0.1.0</span>
      </div>
    </footer>
  );
}
