"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Upload } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { ALLOWED_IMAGE_EXTENSIONS, validateImageFile } from "@/lib/uploads";
import { getDatasetMeta, datasetMeta } from "@/lib/datasets";

const pipeline = [
  {
    step: "01",
    title: "Road extraction",
    description: "Segment roads under cloud and canopy cover",
    href: "/extraction",
  },
  {
    step: "02",
    title: "Network healing",
    description: "Resolve disjoint components with DSU or MST",
    href: "/graph",
  },
  {
    step: "03",
    title: "Disaster simulation",
    description: "Model flood, closure, and accident scenarios",
    href: "/simulation",
  },
  {
    step: "04",
    title: "Reports",
    description: "Export GeoJSON, CSV, and print briefs",
    href: "/reports",
  },
];

const activity = [
  {
    time: "15 min",
    title: "Graph healing complete",
    description: "Connected 2 disjoint components in the Mumbai region using a 45 m DSU threshold.",
    tone: "success" as const,
  },
  {
    time: "1 hr",
    title: "Segmentation run complete",
    description: "Road mask extracted from Sentinel-2 imagery with an IoU of 0.884.",
    tone: "primary" as const,
  },
  {
    time: "2 hr",
    title: "Imagery registered",
    description: "GeoTIFF patch indexed for the Mumbai region under EPSG:4326.",
    tone: "neutral" as const,
  },
];

export default function Dashboard() {
  const {
    selectedDataset,
    setSelectedDataset,
    uploadedFileName,
    isUploading,
    setUploadedFileName,
    setIsUploading,
    analyses,
    addAnalysis,
    graphMetrics,
    simulationResult,
  } = useAppStore();

  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const region = getDatasetMeta(selectedDataset);

  const metrics = [
    {
      label: "Extracted road length",
      value: "145.2",
      unit: "km",
      note: "Static demo baseline",
      tone: "neutral" as const,
    },
    {
      label: "Connected components",
      value: String(graphMetrics.connectedComponents),
      unit: "components",
      note:
        graphMetrics.connectedComponents === 1 ? "Fully connected" : "Disjoint subgraphs present",
      tone: graphMetrics.connectedComponents === 1 ? ("success" as const) : ("warning" as const),
    },
    {
      label: "Average node degree",
      value: graphMetrics.avgDegree.toFixed(2),
      unit: "deg",
      note: `Density ${graphMetrics.density}`,
      tone: "neutral" as const,
    },
    {
      label: "Resilience index",
      value: simulationResult.resilienceIndex.toFixed(1),
      unit: "/ 100",
      note:
        simulationResult.resilienceIndex >= 70
          ? "Stable · threshold 70"
          : simulationResult.resilienceIndex >= 50
            ? "Degraded · threshold 70"
            : "Critical · threshold 70",
      tone:
        simulationResult.resilienceIndex >= 70
          ? ("success" as const)
          : simulationResult.resilienceIndex >= 50
            ? ("warning" as const)
            : ("danger" as const),
    },
  ];

  const handleFileUpload = async (file: File) => {
    const validationError = validateImageFile(file);

    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? "The upload request was rejected.");
      }

      setUploadedFileName(data.fileName);
      addAnalysis({
        id: `AN-${Math.floor(1000 + Math.random() * 9000)}`,
        name: `Manual upload — ${data.fileName}`,
        date: new Date().toISOString().split("T")[0],
        dataset: data.sensor,
        status: "Completed",
        type: "Image registration",
        resilienceIndex: 82.4,
      });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The upload could not be completed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      void handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      void handleFileUpload(e.target.files[0]);
    }

    // Allow re-selecting the same file after a validation error.
    e.target.value = "";
  };

  const toneClass = {
    success: "text-success",
    warning: "text-warning",
    danger: "text-danger",
    neutral: "text-muted",
  };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
            Operations overview
          </p>
          <h1 className="page-title mt-1">Network overview</h1>
          <p className="page-description">
            {region.label} · {region.source} · {region.date}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="dataset-select" className="sr-only">
            Active region
          </label>
          <select
            id="dataset-select"
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
            className="select w-auto max-w-[260px] text-[12px]"
          >
            {Object.entries(datasetMeta).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.shortLabel}
              </option>
            ))}
          </select>
          <Link href="/extraction" className="btn-secondary">
            Open extraction
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section
        aria-label="Key network metrics"
        className="panel grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4"
      >
        {metrics.map((metric) => (
          <div key={metric.label} className="bg-surface p-4">
            <p className="text-[11px] font-medium text-muted">{metric.label}</p>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-[22px] font-semibold tracking-tight text-foreground">
                {metric.value}
              </span>
              <span className="text-[11px] text-muted">{metric.unit}</span>
            </p>
            <p className={`mt-1.5 flex items-center gap-1.5 text-[11px] ${toneClass[metric.tone]}`}>
              <span className="status-dot" aria-hidden="true" />
              {metric.note}
            </p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="flex flex-col gap-5 xl:col-span-2">
          <section className="panel overflow-hidden" aria-labelledby="recent-analyses-heading">
            <div className="panel-head">
              <div>
                <h2 id="recent-analyses-heading" className="panel-title">
                  Recent analyses
                </h2>
                <p className="panel-meta mt-0.5">{analyses.length} runs in this workspace</p>
              </div>
              <Link
                href="/reports"
                className="text-[11px] font-medium text-primary hover:text-primary-hover"
              >
                View reports
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="table min-w-[640px]">
                <thead>
                  <tr>
                    <th scope="col">Run</th>
                    <th scope="col">Analysis</th>
                    <th scope="col">Date</th>
                    <th scope="col">Status</th>
                    <th scope="col">Type</th>
                    <th scope="col" className="text-right">
                      Resilience
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {analyses.map((run) => (
                    <tr key={run.id}>
                      <td className="font-mono text-[11px] text-muted">{run.id}</td>
                      <td className="font-medium">{run.name}</td>
                      <td className="font-mono text-[11px] text-muted">{run.date}</td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            run.status === "Completed"
                              ? "text-success"
                              : run.status === "Processing"
                                ? "text-primary"
                                : "text-danger"
                          }`}
                        >
                          <span className="status-dot" aria-hidden="true" />
                          {run.status}
                        </span>
                      </td>
                      <td className="text-muted">{run.type}</td>
                      <td className="text-right font-mono font-medium">
                        {run.resilienceIndex > 0 ? `${run.resilienceIndex}%` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel" aria-labelledby="activity-heading">
            <div className="panel-head">
              <h2 id="activity-heading" className="panel-title">
                Activity
              </h2>
              <span className="panel-meta">Last 3 events</span>
            </div>
            <ul className="divide-y divide-border/70">
              {activity.map((event) => (
                <li key={event.title} className="flex gap-4 px-4 py-3">
                  <span className="w-14 shrink-0 pt-0.5 font-mono text-[10px] text-muted">
                    {event.time}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-[12px] font-medium text-foreground">
                      <span
                        className={`status-dot ${
                          event.tone === "success"
                            ? "text-success"
                            : event.tone === "primary"
                              ? "text-primary"
                              : "text-border-strong"
                        }`}
                        aria-hidden="true"
                      />
                      {event.title}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-5 text-muted">{event.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="panel" aria-labelledby="upload-heading">
            <div className="panel-head">
              <h2 id="upload-heading" className="panel-title">
                Register imagery
              </h2>
              <span className="panel-meta">Max 50 MB</span>
            </div>
            <div className="p-4">
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-7 text-center transition-colors ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-border-strong bg-surface-subtle"
                }`}
              >
                {isUploading ? (
                  <>
                    <span
                      className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"
                      aria-hidden="true"
                    />
                    <span className="text-[12px] text-muted" role="status">
                      Registering imagery…
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-muted" aria-hidden="true" />
                    <p className="text-[12px] text-foreground">
                      Drop a file or{" "}
                      <label className="cursor-pointer font-medium text-primary hover:text-primary-hover">
                        browse
                        <input
                          type="file"
                          id="image-file-upload"
                          className="sr-only"
                          accept={ALLOWED_IMAGE_EXTENSIONS.join(",")}
                          onChange={handleFileChange}
                        />
                      </label>
                    </p>
                    <p className="text-[11px] text-muted">
                      GeoTIFF, PNG, JPG, or WebP · max 50 MB · demo only
                    </p>
                  </>
                )}
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="mt-3 border-l-2 border-danger bg-danger/5 px-3 py-2 text-[11px] leading-5 text-danger"
                >
                  {uploadError}
                </p>
              )}

              {uploadedFileName && (
                <div
                  className="mt-3 flex items-center justify-between gap-3 rounded-md border border-success/25 bg-success/5 px-3 py-2"
                  role="status"
                >
                  <span className="flex min-w-0 items-center gap-2 text-[11px] font-medium text-success">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{uploadedFileName}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setUploadedFileName(null)}
                    className="shrink-0 text-[11px] font-medium text-muted hover:text-danger"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="panel overflow-hidden" aria-labelledby="pipeline-heading">
            <div className="panel-head">
              <h2 id="pipeline-heading" className="panel-title">
                Pipeline
              </h2>
              <span className="panel-meta">4 stages</span>
            </div>
            <ul className="divide-y divide-border/70">
              {pipeline.map((stage) => (
                <li key={stage.href}>
                  <Link
                    href={stage.href}
                    className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-subtle"
                  >
                    <span className="font-mono text-[10px] text-muted">{stage.step}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-medium text-foreground">
                        {stage.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted">
                        {stage.description}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
