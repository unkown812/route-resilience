"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronsLeftRight, Play, RefreshCw, ZoomIn, ZoomOut } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export default function ExtractionPage() {
  const {
    isExtracting,
    setIsExtracting,
    extractionMetrics,
    setExtractionMetrics,
    hasExtracted,
    setHasExtracted,
    extractionOpacity,
    setExtractionOpacity,
    sliderPosition,
    setSliderPosition,
  } = useAppStore();

  const [zoom, setZoom] = useState(100);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleRunAI = async () => {
    setError(null);
    setIsExtracting(true);
    setHasExtracted(false);

    try {
      const res = await fetch("/api/segment", { method: "POST" });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? "Segmentation did not return a result.");
      }

      setExtractionMetrics(data.metrics);
      setHasExtracted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Segmentation failed. Please try again.");
    } finally {
      setIsExtracting(false);
    }
  };

  const updateSliderFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setSliderPosition(Math.round(pct));
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingSlider) updateSliderFromClientX(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDraggingSlider) updateSliderFromClientX(e.touches[0].clientX);
  };

  type StepStatus = "complete" | "active" | "pending";

  const steps: Array<{ label: string; status: StepStatus }> = [
    { label: "Imagery", status: "complete" },
    { label: "Segmentation", status: hasExtracted ? "complete" : "active" },
    { label: "Graph", status: hasExtracted ? "active" : "pending" },
    { label: "Simulation", status: "pending" },
  ];

  const metricRows = [
    {
      label: "mIoU",
      value: extractionMetrics.iou,
      display: `${Math.round(extractionMetrics.iou * 100)}%`,
    },
    {
      label: "Dice F1",
      value: extractionMetrics.dice,
      display: `${Math.round(extractionMetrics.dice * 100)}%`,
    },
    {
      label: "Recall",
      value: extractionMetrics.recall,
      display: `${Math.round(extractionMetrics.recall * 100)}%`,
    },
    {
      label: "Precision",
      value: extractionMetrics.precision,
      display: `${Math.round(extractionMetrics.precision * 100)}%`,
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Stage 01</p>
          <h1 className="page-title mt-1">Road extraction</h1>
          <p className="page-description">
            Segment road surfaces from satellite imagery and recover links hidden under cloud,
            shadow, and canopy.
          </p>
        </div>

        <dl className="hidden items-center gap-5 sm:flex">
          <div>
            <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Model</dt>
            <dd className="mt-0.5 text-[12px] font-medium text-foreground">ResNet-50 U-Net</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Source</dt>
            <dd className="mt-0.5 text-[12px] font-medium text-foreground">Sentinel-2 L2A</dd>
          </div>
        </dl>
      </div>

      <ol
        aria-label="Pipeline progress"
        className="panel flex items-center gap-2 overflow-x-auto px-4 py-3"
      >
        {steps.map((step, index) => (
          <li key={step.label} className="flex shrink-0 items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-semibold ${
                step.status === "complete"
                  ? "border-success bg-success text-white"
                  : step.status === "active"
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border text-muted"
              }`}
              aria-hidden="true"
            >
              {step.status === "complete" ? <Check className="h-3 w-3" /> : index + 1}
            </span>
            <span
              className={`text-[12px] font-medium ${
                step.status === "pending" ? "text-muted" : "text-foreground"
              }`}
            >
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <span className="mx-1 h-px w-8 bg-border" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-4">
        <section
          className="panel overflow-hidden xl:col-span-3"
          aria-labelledby="comparison-heading"
        >
          <div className="panel-head">
            <div>
              <h2 id="comparison-heading" className="panel-title">
                Before / after comparison
              </h2>
              <p className="panel-meta mt-0.5">
                {hasExtracted
                  ? "Drag the divider to compare raw and segmented imagery"
                  : "Run segmentation to load the mask overlay"}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-2 sm:flex">
                <label htmlFor="opacity-slider" className="text-[11px] text-muted">
                  Overlay
                </label>
                <input
                  id="opacity-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={extractionOpacity}
                  onChange={(e) => setExtractionOpacity(+e.target.value)}
                  className="range w-20"
                />
                <span className="w-8 font-mono text-[10px] text-muted">
                  {Math.round(extractionOpacity * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(50, z - 25))}
                  className="icon-btn"
                  aria-label="Zoom out"
                  disabled={zoom <= 50}
                >
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-10 text-center font-mono text-[10px] text-muted">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(200, z + 25))}
                  className="icon-btn"
                  aria-label="Zoom in"
                  disabled={zoom >= 200}
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-3">
            <div
              ref={containerRef}
              onMouseMove={handleMouseMove}
              onMouseUp={() => setIsDraggingSlider(false)}
              onMouseLeave={() => setIsDraggingSlider(false)}
              onTouchMove={handleTouchMove}
              onTouchEnd={() => setIsDraggingSlider(false)}
              className="relative h-[480px] w-full select-none overflow-hidden rounded-md border border-border bg-rail"
            >
              <div
                className="absolute inset-0 transition-transform duration-150"
                style={{ transform: `scale(${zoom / 100})` }}
              >
                <Image
                  src="/images/raw_satellite_patch.png"
                  alt="Raw satellite imagery of a road network"
                  fill
                  className="object-cover"
                  priority
                  sizes="(min-width: 1280px) 75vw, 100vw"
                />

                {hasExtracted && (
                  <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                  >
                    <Image
                      src="/images/segmented_road_mask.png"
                      alt="Segmented road mask overlay"
                      fill
                      className="object-cover"
                      sizes="(min-width: 1280px) 75vw, 100vw"
                      style={{ opacity: extractionOpacity }}
                    />
                  </div>
                )}
              </div>

              <span className="absolute left-3 top-3 rounded-sm border border-white/10 bg-rail/90 px-2 py-1 font-mono text-[10px] text-white">
                Raw imagery
              </span>

              {hasExtracted && (
                <>
                  <span className="absolute right-3 top-3 rounded-sm border border-white/10 bg-primary px-2 py-1 font-mono text-[10px] text-on-primary">
                    Road mask
                  </span>

                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Comparison divider"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={sliderPosition}
                    aria-valuetext={`${sliderPosition}% raw imagery`}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        setSliderPosition(Math.max(0, sliderPosition - 5));
                      } else if (e.key === "ArrowRight") {
                        e.preventDefault();
                        setSliderPosition(Math.min(100, sliderPosition + 5));
                      } else if (e.key === "Home") {
                        e.preventDefault();
                        setSliderPosition(0);
                      } else if (e.key === "End") {
                        e.preventDefault();
                        setSliderPosition(100);
                      }
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setIsDraggingSlider(true);
                    }}
                    onTouchStart={() => setIsDraggingSlider(true)}
                    className="absolute inset-y-0 z-20 flex w-1 -translate-x-1/2 cursor-ew-resize items-center justify-center bg-white/90"
                    style={{ left: `${sliderPosition}%` }}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-white text-primary">
                      <ChevronsLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </>
              )}

              {!hasExtracted && !isExtracting && (
                <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-rail/90 px-3 py-2">
                  <p className="text-[11px] text-rail-muted">
                    No mask loaded. Run the segmentation pipeline to enable the comparison view.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <section className="panel" aria-labelledby="inference-heading">
            <div className="panel-head">
              <h2 id="inference-heading" className="panel-title">
                Inference
              </h2>
              <span className="panel-meta">Mock model</span>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <dl className="divide-y divide-border/70">
                <div className="flex items-center justify-between gap-3 pb-2.5">
                  <dt className="text-[11px] text-muted">Architecture</dt>
                  <dd className="text-right text-[11px] font-medium text-foreground">
                    ResNet-50 U-Net
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-[11px] text-muted">Confidence cutoff</dt>
                  <dd className="font-mono text-[11px] font-medium text-foreground">0.65</dd>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2.5">
                  <dt className="text-[11px] text-muted">Input patch</dt>
                  <dd className="font-mono text-[11px] font-medium text-foreground">4096² px</dd>
                </div>
              </dl>

              {isExtracting ? (
                <button type="button" disabled className="btn-primary w-full">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Running segmentation…
                </button>
              ) : (
                <button
                  id="run-extraction-btn"
                  type="button"
                  onClick={handleRunAI}
                  className="btn-primary w-full"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Run segmentation
                </button>
              )}

              {error && (
                <p
                  role="alert"
                  className="border-l-2 border-danger bg-danger/5 px-3 py-2 text-[11px] leading-5 text-danger"
                >
                  {error}
                </p>
              )}
            </div>
          </section>

          <section className="panel" aria-labelledby="metrics-heading">
            <div className="panel-head">
              <h2 id="metrics-heading" className="panel-title">
                Model metrics
              </h2>
              {hasExtracted && <span className="badge-success">Complete</span>}
            </div>

            {hasExtracted ? (
              <dl className="divide-y divide-border/70 px-4">
                {metricRows.map((metric) => (
                  <div key={metric.label} className="py-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[11px] text-muted">{metric.label}</dt>
                      <dd className="font-mono text-[11px] font-medium text-foreground">
                        {metric.display}
                      </dd>
                    </div>
                    <div
                      className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-border"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.round(metric.value * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-[11px] text-muted">Inference time</dt>
                  <dd className="font-mono text-[11px] font-medium text-foreground">
                    {extractionMetrics.inferenceTime}s
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="px-4 py-8 text-center text-[12px] leading-5 text-muted">
                Run segmentation to populate IoU, Dice, recall, and precision.
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
