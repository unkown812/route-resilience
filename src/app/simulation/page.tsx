"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Car,
  Construction,
  Info,
  Play,
  RefreshCw,
  ShieldAlert,
  Waves,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import MapContainer from "@/components/maps/MapContainer";
import { useAppStore } from "@/store/useAppStore";
import { networkStats } from "@/lib/network";

const delayData = [
  { intensity: 0, delay: 0 },
  { intensity: 20, delay: 12 },
  { intensity: 40, delay: 28 },
  { intensity: 60, delay: 52 },
  { intensity: 80, delay: 84 },
  { intensity: 100, delay: 120 },
];

const criticalRoadsData = [
  { name: "Sion Circle", bottleneckIndex: 92 },
  { name: "Kurla Link", bottleneckIndex: 85 },
  { name: "BKC Expressway", bottleneckIndex: 72 },
  { name: "Worli Sealink", bottleneckIndex: 68 },
  { name: "LBS Marg", bottleneckIndex: 54 },
];

const disasterTypes = [
  { key: "flood", label: "Flood", description: "Water covers low-lying roads", icon: Waves },
  { key: "accident", label: "Accident", description: "Highway lane blockage", icon: Car },
  { key: "closure", label: "Closure", description: "VIP or civil road closure", icon: ShieldAlert },
  {
    key: "construction",
    label: "Construction",
    description: "Metro works narrow lanes",
    icon: Construction,
  },
] as const;

const selectedNode = {
  id: "N2",
  label: "Kurla Flyover Junction",
  degree: 3,
  betweenness: 0.765,
  critical: true,
};

export default function SimulationPage() {
  const {
    selectedDisaster,
    setSelectedDisaster,
    disasterIntensity,
    setDisasterIntensity,
    simulationResult,
    setSimulationResult,
    isSimulating,
    setIsSimulating,
    addNotification,
  } = useAppStore();

  const [showHeatmap, setShowHeatmap] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSimulate = async () => {
    if (!selectedDisaster) return;

    setError(null);
    setIsSimulating(true);

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disaster: selectedDisaster, intensity: disasterIntensity }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? "The simulation did not return a result.");
      }

      setSimulationResult({
        ...data.result,
        disaster: selectedDisaster,
        intensity: disasterIntensity,
      });
      addNotification(
        `${selectedDisaster} simulation complete. Resilience index: ${data.result.resilienceIndex}%.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "The simulation failed. Please try again.");
    } finally {
      setIsSimulating(false);
    }
  };

  const resilience = simulationResult.resilienceIndex;
  const resilienceStatus = resilience < 50 ? "Critical" : resilience < 70 ? "Degraded" : "Stable";
  const resilienceTone =
    resilience < 50 ? "text-danger" : resilience < 70 ? "text-warning" : "text-success";
  const recommendations = simulationResult.recommendations ?? [];
  const priorityTone = {
    high: "text-danger",
    medium: "text-warning",
    low: "text-muted",
  } as const;

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Stage 03</p>
          <h1 className="page-title mt-1">Disaster simulation</h1>
          <p className="page-description">
            Apply hazard scenarios to the healed road graph, measure travel delay, and inspect
            alternative routes and critical bottlenecks.
          </p>
        </div>

        <dl className="hidden items-center gap-5 sm:flex">
          <div>
            <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Hazard</dt>
            <dd className="mt-0.5 text-[12px] font-medium capitalize text-foreground">
              {selectedDisaster ?? "None selected"}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Intensity</dt>
            <dd className="mt-0.5 font-mono text-[12px] font-medium text-foreground">
              {disasterIntensity}%
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <section className="panel overflow-hidden lg:col-span-2" aria-labelledby="map-heading">
          <div className="panel-head">
            <div>
              <h2 id="map-heading" className="panel-title">
                Network map
              </h2>
              <p className="panel-meta mt-0.5">Mumbai Metropolitan Region · EPSG:4326</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-muted">
              <input
                id="heatmap-toggle"
                type="checkbox"
                checked={showHeatmap}
                onChange={(e) => setShowHeatmap(e.target.checked)}
                className="h-3.5 w-3.5 accent-primary"
              />
              Criticality heatmap
            </label>
          </div>

          <div className="p-3">
            <div className="relative h-[460px] w-full">
              <MapContainer
                showRoads
                showCriticalNodes
                showHeatmap={showHeatmap}
                showAlternativeRoutes
                showDisconnectedRoads
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <p className="text-[11px] text-muted">
                {networkStats.nodeCount} nodes · {networkStats.linkCount} links ·{" "}
                {networkStats.isolatedComponentCount} isolated components ·{" "}
                {networkStats.criticalNodeCount} critical bottlenecks
              </p>
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] text-muted">
                <li className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
                  Critical node
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  Standard node
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-0.5 w-3 bg-warning" aria-hidden="true" />
                  Healed link
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-0.5 w-3 bg-success" aria-hidden="true" />
                  Alternative route
                </li>
              </ul>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3 sm:grid-cols-4">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Node</dt>
                <dd className="mt-0.5 font-mono text-[12px] font-medium text-primary">
                  {selectedNode.id}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Intersection</dt>
                <dd className="mt-0.5 text-[12px] font-medium text-foreground">
                  {selectedNode.label}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Degree</dt>
                <dd className="mt-0.5 font-mono text-[12px] font-medium text-foreground">
                  {selectedNode.degree}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Betweenness</dt>
                <dd className="mt-0.5 flex items-center gap-2 font-mono text-[12px] font-medium text-foreground">
                  {selectedNode.betweenness}
                  <span className="badge-danger">Critical</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <section className="panel" aria-labelledby="scenario-heading">
            <div className="panel-head">
              <h2 id="scenario-heading" className="panel-title">
                Scenario
              </h2>
              <span className="panel-meta">Mock simulation</span>
            </div>

            <div className="flex flex-col gap-4 p-4">
              <fieldset>
                <legend className="field-label mb-2">Hazard type</legend>
                <div className="grid grid-cols-2 gap-2">
                  {disasterTypes.map((disaster) => {
                    const Icon = disaster.icon;
                    const isSelected = selectedDisaster === disaster.key;
                    return (
                      <button
                        key={disaster.key}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedDisaster(disaster.key)}
                        className={`flex flex-col gap-1.5 rounded-md border p-2.5 text-left transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border bg-surface hover:bg-surface-subtle"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${isSelected ? "text-primary" : "text-muted"}`}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] font-medium text-foreground">
                          {disaster.label}
                        </span>
                        <span className="text-[10px] leading-4 text-muted">
                          {disaster.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="disaster-intensity-slider" className="text-[11px] text-muted">
                    Intensity
                  </label>
                  <span className="font-mono text-[11px] font-medium text-foreground">
                    {disasterIntensity}%
                  </span>
                </div>
                <input
                  id="disaster-intensity-slider"
                  type="range"
                  min="10"
                  max="100"
                  value={disasterIntensity}
                  onChange={(e) => setDisasterIntensity(+e.target.value)}
                  className="range"
                />
                <p className="mt-1.5 text-[10px] leading-4 text-muted">
                  Higher intensity blocks a wider radius around the selected hazard.
                </p>
              </div>

              {isSimulating ? (
                <button type="button" disabled className="btn-primary w-full">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Simulating…
                </button>
              ) : (
                <button
                  id="run-simulation-btn"
                  type="button"
                  onClick={handleSimulate}
                  disabled={!selectedDisaster}
                  className="btn-primary w-full"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Run simulation
                </button>
              )}
              {!selectedDisaster && (
                <p className="text-[10px] leading-4 text-muted">
                  Select a hazard to run a scenario.
                </p>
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

          <section className="panel" aria-labelledby="results-heading">
            <div className="panel-head">
              <h2 id="results-heading" className="panel-title">
                Results
              </h2>
              <span className="panel-meta">
                {simulationResult.disaster ? "Latest run" : "Baseline network"}
              </span>
            </div>

            <div className="p-4" aria-live="polite">
              <p className="text-[11px] text-muted">Resilience index</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-[28px] font-semibold leading-none tracking-tight text-foreground">
                  {resilience}
                </span>
                <span className="text-[11px] text-muted">/ 100</span>
              </div>
              <p
                className={`mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium ${resilienceTone}`}
              >
                <span className="status-dot" aria-hidden="true" />
                {resilienceStatus}
              </p>

              <dl className="mt-4 divide-y divide-border/70 border-t border-border">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-[11px] text-muted">Travel delay</dt>
                  <dd className="font-mono text-[11px] font-medium text-foreground">
                    +{simulationResult.totalDelayPct}%
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-[11px] text-muted">Alternative routes</dt>
                  <dd className="font-mono text-[11px] font-medium text-foreground">
                    {simulationResult.altRoutesFound}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-[11px] text-muted">Impacted segments</dt>
                  <dd className="font-mono text-[11px] font-medium text-foreground">
                    {simulationResult.criticalRoadsCount}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {recommendations.length > 0 && (
            <section className="panel" aria-labelledby="recommendations-heading">
              <div className="panel-head">
                <h2 id="recommendations-heading" className="panel-title">
                  Recommendations
                </h2>
                <span className="panel-meta">
                  {simulationResult.disaster
                    ? `${simulationResult.disaster} scenario`
                    : "Scenario output"}
                </span>
              </div>
              <div className="flex flex-col gap-3 p-4">
                {resilience < 70 && (
                  <p className="flex items-start gap-2 border-l-2 border-danger bg-danger/5 px-3 py-2 text-[11px] leading-5 text-danger">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Resilience is below the 70 threshold. Prioritise bypass capacity and emergency
                    access.
                  </p>
                )}

                <ol className="divide-y divide-border/70">
                  {recommendations.map((recommendation, index) => (
                    <li
                      key={recommendation.title}
                      className="flex gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <span className="font-mono text-[10px] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-foreground">
                          {recommendation.title}
                          <span
                            className={`text-[10px] uppercase tracking-[0.06em] ${priorityTone[recommendation.priority]}`}
                          >
                            {recommendation.priority}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] leading-5 text-muted">
                          {recommendation.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}
        </div>
      </div>

      <section className="panel" aria-labelledby="charts-heading">
        <div className="panel-head">
          <h2 id="charts-heading" className="panel-title">
            Analytical charts
          </h2>
          <span className="panel-meta">Static sample series</span>
        </div>
        <div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2">
          <figure>
            <figcaption className="mb-2 text-[11px] text-muted">
              Travel delay vs. hazard intensity
            </figcaption>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={delayData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#e4e4df" vertical={false} />
                  <XAxis
                    dataKey="intensity"
                    tick={{ fill: "#666a70", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "#e4e4df" }}
                  />
                  <YAxis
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
                  <Line
                    type="monotone"
                    dataKey="delay"
                    stroke="#1d4ed8"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: "#1d4ed8" }}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </figure>

          <figure>
            <figcaption className="mb-2 text-[11px] text-muted">
              Bottleneck centrality score
            </figcaption>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={criticalRoadsData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
                >
                  <CartesianGrid stroke="#e4e4df" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: "#666a70", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "#e4e4df" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={82}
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
                  <Bar dataKey="bottleneckIndex" radius={[0, 2, 2, 0]}>
                    {criticalRoadsData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.bottleneckIndex >= 80
                            ? "#b91c1c"
                            : entry.bottleneckIndex >= 65
                              ? "#b45309"
                              : "#1d4ed8"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </figure>
        </div>
      </section>

      <p className="flex items-start gap-2 text-[11px] leading-5 text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Results and charts are generated from static demo data. The map is an accessible region with
        a text summary above; the node summary under the map lists a representative demo node.
      </p>
    </>
  );
}
