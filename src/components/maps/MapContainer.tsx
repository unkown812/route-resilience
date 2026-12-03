"use client";

import dynamic from "next/dynamic";
import React from "react";

const LazyMapComponent = dynamic(() => import("./MapComponent"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-md border border-border bg-surface-subtle"
    >
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"
        aria-hidden="true"
      />
      <span className="text-[11px] text-muted">Loading map…</span>
    </div>
  ),
});

interface MapContainerProps {
  showRoads?: boolean;
  showCriticalNodes?: boolean;
  showHeatmap?: boolean;
  showAlternativeRoutes?: boolean;
  showDisconnectedRoads?: boolean;
}

export default function MapContainer(props: MapContainerProps) {
  return <LazyMapComponent {...props} />;
}
