"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { networkStats } from "@/lib/network";

const scenarioData = [
  { scenario: "Flood", baseline: 82, simulated: 37 },
  { scenario: "Accident", baseline: 82, simulated: 68 },
  { scenario: "Closure", baseline: 82, simulated: 57 },
  { scenario: "Construction", baseline: 82, simulated: 71 },
  { scenario: "Baseline", baseline: 82, simulated: 82 },
];

const reportHistory = [
  {
    id: "REP-9901",
    title: "Mumbai Eastern Suburbs Monsoon Risk Study",
    type: "PDF report",
    date: "2026-06-30",
    size: "2.4 MB",
  },
  {
    id: "REP-9900",
    title: "Sion Circle Bottleneck GeoJSON Network",
    type: "GeoJSON vector",
    date: "2026-06-28",
    size: "840 KB",
  },
  {
    id: "REP-9899",
    title: "Dehradun Landslide Graph Edge Indices",
    type: "CSV topology",
    date: "2026-06-25",
    size: "120 KB",
  },
  {
    id: "REP-9898",
    title: "Kochi Port Access Path Analysis Report",
    type: "PDF report",
    date: "2026-06-20",
    size: "3.1 MB",
  },
];

const exportLabels: Record<string, string> = {
  pdf: "PDF brief",
  csv: "CSV metrics",
  geojson: "GeoJSON vectors",
};

export default function ReportsPage() {
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const exportTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const handleExport = (type: string) => {
    if (exporting !== null) return;

    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
    }

    setExporting(type);
    setExportNote(null);

    exportTimerRef.current = window.setTimeout(() => {
      exportTimerRef.current = null;
      setExporting(null);
      setExportNote(`${exportLabels[type]} prepared. Demo build — no file was written.`);
    }, 900);
  };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Stage 04</p>
          <h1 className="page-title mt-1">Reports &amp; exports</h1>
          <p className="page-description">
            Compile assessment briefs, export network vectors and metrics, and print a clean summary
            for stakeholders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className="btn-secondary">
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print brief
          </button>
          <button
            id="export-pdf-btn"
            type="button"
            onClick={() => handleExport("pdf")}
            disabled={exporting !== null}
            className="btn-primary"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {exporting === "pdf" ? "Preparing…" : "Export PDF"}
          </button>
        </div>
      </div>

      <section
        aria-label="Report metrics"
        className="panel grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0 print:hidden"
      >
        <div className="p-4">
          <p className="text-[11px] text-muted">Reports compiled</p>
          <p className="mt-2 font-mono text-[22px] font-semibold leading-none tracking-tight text-foreground">
            18
          </p>
          <p className="mt-1.5 text-[11px] text-muted">Across all active regions</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] text-muted">Last generated</p>
          <p className="mt-2 text-[13px] font-medium leading-tight text-foreground">REP-9901</p>
          <p className="mt-1.5 text-[11px] text-muted">Today · 22:45 · Mumbai</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] text-muted">Data source</p>
          <p className="mt-2 text-[13px] font-medium leading-tight text-foreground">
            ISRO · OpenStreetMap
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted">
            <span className="status-dot" aria-hidden="true" />
            Static snapshot · no live sync
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="flex flex-col gap-5 xl:col-span-2">
          <article className="panel p-5 sm:p-6 print:border-0" aria-labelledby="brief-heading">
            <header className="border-b border-border pb-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                Network assessment
              </p>
              <h2
                id="brief-heading"
                className="mt-1 text-[18px] font-semibold tracking-tight text-foreground"
              >
                Mumbai Eastern Freeway &amp; Sion sector
              </h2>
              <p className="mt-1 font-mono text-[10px] text-muted">
                REP-2026-MUMBAI · Generated 30 Jun 2026 · EPSG:4326
              </p>
            </header>

            <div className="flex flex-col gap-4 py-4 text-[12px] leading-6 text-muted">
              <p>
                This brief evaluates road network resilience in the Mumbai Metropolitan Region after
                deep-learning extraction from a Sentinel-2 L2A scene captured on 14 May 2026. The
                baseline graph contains 142 nodes and 188 edges across 145.2 km of extracted
                roadway.
              </p>

              <div className="grid grid-cols-1 gap-5 border-y border-border py-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                    Baseline network
                  </h3>
                  <dl className="mt-2 divide-y divide-border/60">
                    <div className="flex items-center justify-between gap-3 py-1.5">
                      <dt>Extracted road grid</dt>
                      <dd className="font-mono font-medium text-foreground">145.2 km</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-1.5">
                      <dt>Nodes</dt>
                      <dd className="font-mono font-medium text-foreground">142</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-1.5">
                      <dt>Average degree</dt>
                      <dd className="font-mono font-medium text-foreground">2.65</dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                    Vulnerabilities
                  </h3>
                  <dl className="mt-2 divide-y divide-border/60">
                    <div className="flex items-center justify-between gap-3 py-1.5">
                      <dt>Critical bottlenecks</dt>
                      <dd className="font-mono font-medium text-danger">
                        {networkStats.criticalNodeCount}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-1.5">
                      <dt>Healed links</dt>
                      <dd className="font-mono font-medium text-success">2</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-1.5">
                      <dt>Minimum flood index</dt>
                      <dd className="font-mono font-medium text-danger">37.4</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <p>
                <strong className="font-medium text-foreground">Recommendation.</strong> To keep
                medical transport moving during high-intensity flooding, the healed link between
                Santa Cruz access and the Vikhroli eastern bypass should be structurally
                consolidated and reserved for emergency convoys.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4 print:hidden">
              <button
                id="export-pdf-brief-btn"
                type="button"
                onClick={() => handleExport("pdf")}
                disabled={exporting !== null}
                className="btn-primary"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {exporting === "pdf" ? "Preparing…" : "Export PDF brief"}
              </button>
              <button
                id="export-geojson-btn"
                type="button"
                onClick={() => handleExport("geojson")}
                disabled={exporting !== null}
                className="btn-secondary"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {exporting === "geojson" ? "Preparing…" : "GeoJSON"}
              </button>
              <button
                id="export-csv-btn"
                type="button"
                onClick={() => handleExport("csv")}
                disabled={exporting !== null}
                className="btn-secondary"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                {exporting === "csv" ? "Preparing…" : "CSV"}
              </button>
              <span className="ml-auto flex items-center gap-1.5 text-[10px] text-muted">
                <FileText className="h-3 w-3" aria-hidden="true" />
                Print styles enabled
              </span>
            </div>

            {exportNote && (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 border-l-2 border-warning bg-warning/5 px-3 py-2 text-[11px] leading-5 text-warning print:hidden"
              >
                {exportNote}
              </p>
            )}
          </article>

          <section className="panel overflow-hidden print:hidden" aria-labelledby="history-heading">
            <div className="panel-head">
              <h2 id="history-heading" className="panel-title">
                Export history
              </h2>
              <span className="panel-meta">Last 4 reports</span>
            </div>
            <div className="overflow-x-auto">
              <table className="table min-w-[640px]">
                <thead>
                  <tr>
                    <th scope="col">Report</th>
                    <th scope="col">Title</th>
                    <th scope="col">Format</th>
                    <th scope="col">Generated</th>
                    <th scope="col" className="text-right">
                      Size
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportHistory.map((report) => (
                    <tr key={report.id}>
                      <td className="font-mono text-[11px] text-primary">{report.id}</td>
                      <td className="font-medium">{report.title}</td>
                      <td className="text-muted">{report.type}</td>
                      <td className="font-mono text-[11px] text-muted">{report.date}</td>
                      <td className="text-right font-mono text-[11px]">{report.size}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-5 print:hidden">
          <section className="panel" aria-labelledby="comparison-heading">
            <div className="panel-head">
              <h2 id="comparison-heading" className="panel-title">
                Scenario comparison
              </h2>
              <span className="panel-meta">Resilience index</span>
            </div>
            <div className="p-4">
              <ul className="mb-3 flex items-center gap-4 text-[10px] text-muted">
                <li className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#d4d4ce]" aria-hidden="true" />
                  Baseline
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-primary" aria-hidden="true" />
                  Simulated
                </li>
              </ul>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={scenarioData}
                    layout="vertical"
                    margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                    barGap={2}
                  >
                    <CartesianGrid stroke="#e4e4df" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tick={{ fill: "#666a70", fontSize: 10 }}
                      tickLine={false}
                      axisLine={{ stroke: "#e4e4df" }}
                    />
                    <YAxis
                      type="category"
                      dataKey="scenario"
                      width={78}
                      tick={{ fill: "#666a70", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        fontSize: 11,
                        border: "1px solid #e4e4df",
                        borderRadius: 6,
                      }}
                    />
                    <Bar dataKey="baseline" fill="#d4d4ce" barSize={5} radius={[0, 1, 1, 0]} />
                    <Bar dataKey="simulated" barSize={5} radius={[0, 1, 1, 0]}>
                      {scenarioData.map((entry) => (
                        <Cell
                          key={entry.scenario}
                          fill={entry.simulated < 50 ? "#b91c1c" : "#1d4ed8"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <p className="mt-3 flex items-start gap-2 border-l-2 border-danger bg-danger/5 px-3 py-2 text-[11px] leading-5 text-danger">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Flooding removes 45 points from the baseline index, the largest drop of any
                scenario.
              </p>
            </div>
          </section>

          <section className="panel" aria-labelledby="formats-heading">
            <div className="panel-head">
              <h2 id="formats-heading" className="panel-title">
                Available formats
              </h2>
            </div>
            <dl className="divide-y divide-border/70 px-4">
              <div className="py-3">
                <dt className="flex items-center justify-between gap-3 text-[11px] font-medium text-foreground">
                  PDF brief
                  <span className="font-mono text-[10px] text-muted">.pdf</span>
                </dt>
                <dd className="mt-0.5 text-[11px] leading-5 text-muted">
                  Print-ready assessment for stakeholders.
                </dd>
              </div>
              <div className="py-3">
                <dt className="flex items-center justify-between gap-3 text-[11px] font-medium text-foreground">
                  GeoJSON vectors
                  <span className="font-mono text-[10px] text-muted">.geojson</span>
                </dt>
                <dd className="mt-0.5 text-[11px] leading-5 text-muted">
                  Road geometry with status attributes.
                </dd>
              </div>
              <div className="py-3">
                <dt className="flex items-center justify-between gap-3 text-[11px] font-medium text-foreground">
                  CSV metrics
                  <span className="font-mono text-[10px] text-muted">.csv</span>
                </dt>
                <dd className="mt-0.5 text-[11px] leading-5 text-muted">
                  Node, edge, and centrality tables for analysis.
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
