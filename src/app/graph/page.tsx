"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, GitMerge, RefreshCw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { networkEdges, networkNodes } from "@/lib/network";

const betweennessByNode: Record<string, string> = {
  N1: "0.842",
  N2: "0.765",
  N6: "0.680",
  N8: "0.590",
  N4: "0.512",
};

const degreeByNode = networkEdges.reduce<Record<string, number>>((degrees, edge) => {
  degrees[edge.from] = (degrees[edge.from] ?? 0) + 1;
  degrees[edge.to] = (degrees[edge.to] ?? 0) + 1;
  return degrees;
}, {});

const centralityNodes = Object.entries(betweennessByNode).map(([nodeId, betweenness]) => {
  const node = networkNodes.find((candidate) => candidate.id === nodeId);

  return {
    node: nodeId,
    location: node?.label ?? "Unknown node",
    degree: degreeByNode[nodeId] ?? 0,
    betweenness,
    status: node?.critical ? "Critical" : "Moderate",
  };
});

const pipelineSteps = [
  { label: "Road mask", description: "Binary segmentation" },
  { label: "Skeleton", description: "Medial axis thinning" },
  { label: "Road graph", description: "Raw node-edge topology" },
  { label: "Healed graph", description: "Consolidated network" },
] as const;

export default function GraphConstructionPage() {
  const {
    healingMethod,
    setHealingMethod,
    edgeThreshold,
    setEdgeThreshold,
    healingStrength,
    setHealingStrength,
    graphMetrics,
    setGraphMetrics,
    isHealing,
    setIsHealing,
    hasHealed,
    setHasHealed,
    addNotification,
  } = useAppStore();

  const [error, setError] = useState<string | null>(null);

  const handleRunHealing = async () => {
    setError(null);
    setIsHealing(true);
    setHasHealed(false);

    try {
      const res = await fetch("/api/heal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: healingMethod,
          threshold: edgeThreshold,
          strength: healingStrength,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? "Healing did not return a result.");
      }

      setGraphMetrics(data.metrics);
      setHasHealed(true);
      addNotification(
        `Graph healed using ${healingMethod.toUpperCase()}. Connected components consolidated.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Graph healing failed. Please try again.");
    } finally {
      setIsHealing(false);
    }
  };

  const isConnected = graphMetrics.connectedComponents === 1;

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Stage 02</p>
          <h1 className="page-title mt-1">Network healing</h1>
          <p className="page-description">
            Extract a topological graph from the road mask and reconnect disjoint components with
            DSU or minimum spanning tree heuristics.
          </p>
        </div>

        <dl className="hidden items-center gap-5 sm:flex">
          <div>
            <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Heuristic</dt>
            <dd className="mt-0.5 text-[12px] font-medium uppercase text-foreground">
              {healingMethod}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.08em] text-muted">Threshold</dt>
            <dd className="mt-0.5 font-mono text-[12px] font-medium text-foreground">
              {edgeThreshold} m
            </dd>
          </div>
        </dl>
      </div>

      <ol
        aria-label="Graph pipeline stages"
        className="panel grid grid-cols-2 overflow-hidden md:grid-cols-4"
      >
        {pipelineSteps.map((step, index) => {
          const isFinalStep = index === pipelineSteps.length - 1;
          const isComplete = !isFinalStep || hasHealed;
          const isCurrent = isFinalStep && !hasHealed;

          return (
            <li
              key={step.label}
              aria-current={isCurrent ? "step" : undefined}
              className={`border-b-2 px-3 py-2.5 ${
                isCurrent ? "border-primary bg-primary/5" : "border-transparent"
              } ${index < pipelineSteps.length - 1 ? "md:border-r md:border-r-border" : ""}`}
            >
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                {isComplete ? (
                  <Check className="h-3 w-3 text-success" aria-hidden="true" />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </span>
              <span
                className={`mt-0.5 block text-[12px] font-medium ${
                  isCurrent ? "text-primary" : "text-foreground"
                }`}
              >
                {step.label}
              </span>
              <span className="mt-0.5 block text-[10px] text-muted">{step.description}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="flex flex-col gap-5 xl:col-span-2">
          <section className="panel" aria-labelledby="healing-heading">
            <div className="panel-head">
              <div>
                <h2 id="healing-heading" className="panel-title">
                  Healing parameters
                </h2>
                <p className="panel-meta mt-0.5">Choose a heuristic and gap tolerance</p>
              </div>
              <span className="badge">{healingMethod.toUpperCase()}</span>
            </div>

            <div className="flex flex-col gap-4 p-4">
              <fieldset>
                <legend className="field-label mb-2">Heuristic</legend>
                <div className="grid grid-cols-2 gap-0.5 rounded-md border border-border bg-surface-subtle p-0.5">
                  <button
                    type="button"
                    aria-pressed={healingMethod === "dsu"}
                    onClick={() => setHealingMethod("dsu")}
                    className={`h-8 rounded-sm text-[11px] font-medium transition-colors ${
                      healingMethod === "dsu"
                        ? "bg-surface text-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    Disjoint set union
                  </button>
                  <button
                    type="button"
                    aria-pressed={healingMethod === "mst"}
                    onClick={() => setHealingMethod("mst")}
                    className={`h-8 rounded-sm text-[11px] font-medium transition-colors ${
                      healingMethod === "mst"
                        ? "bg-surface text-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    Minimum spanning tree
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-muted">
                  {healingMethod === "dsu"
                    ? "DSU groups disjoint components by coordinate proximity and bridges the smallest gaps first."
                    : "MST builds a minimal connectivity backbone between component centroids."}
                </p>
              </fieldset>

              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 md:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="threshold-slider" className="text-[11px] text-muted">
                      Edge distance threshold
                    </label>
                    <span className="font-mono text-[11px] font-medium text-foreground">
                      {edgeThreshold} m
                    </span>
                  </div>
                  <input
                    id="threshold-slider"
                    type="range"
                    min="10"
                    max="100"
                    value={edgeThreshold}
                    onChange={(e) => setEdgeThreshold(+e.target.value)}
                    className="range"
                  />
                  <p className="mt-1.5 text-[10px] leading-4 text-muted">
                    Maximum gap span allowed between components.
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="strength-slider" className="text-[11px] text-muted">
                      Connection strength
                    </label>
                    <span className="font-mono text-[11px] font-medium text-foreground">
                      {healingStrength}%
                    </span>
                  </div>
                  <input
                    id="strength-slider"
                    type="range"
                    min="10"
                    max="100"
                    value={healingStrength}
                    onChange={(e) => setHealingStrength(+e.target.value)}
                    className="range"
                  />
                  <p className="mt-1.5 text-[10px] leading-4 text-muted">
                    Share of the threshold required to close a gap.
                  </p>
                </div>
              </div>

              {isHealing ? (
                <button type="button" disabled className="btn-primary w-full">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Running healing pipeline…
                </button>
              ) : (
                <button
                  id="run-healing-btn"
                  type="button"
                  onClick={handleRunHealing}
                  className="btn-primary w-full"
                >
                  <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
                  Execute graph healing
                </button>
              )}

              {hasHealed && (
                <p
                  role="status"
                  className={`flex items-start gap-2 border-l-2 px-3 py-2 text-[11px] leading-5 ${
                    isConnected
                      ? "border-success bg-success/5 text-success"
                      : "border-warning bg-warning/5 text-warning"
                  }`}
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {isConnected
                    ? "Disjoint subgraphs integrated. The network now forms a single connected component."
                    : `Healing completed, but ${graphMetrics.connectedComponents} connected components remain.`}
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

          <section className="panel overflow-hidden" aria-labelledby="centrality-heading">
            <div className="panel-head">
              <h2 id="centrality-heading" className="panel-title">
                Critical nodes
              </h2>
              <span className="panel-meta">Demo values · ranked by betweenness</span>
            </div>
            <div className="overflow-x-auto">
              <table className="table min-w-[620px]">
                <thead>
                  <tr>
                    <th scope="col">Node</th>
                    <th scope="col">Location</th>
                    <th scope="col">Degree</th>
                    <th scope="col">Betweenness</th>
                    <th scope="col" className="text-right">
                      Risk
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {centralityNodes.map((node) => (
                    <tr key={node.node}>
                      <td className="font-mono text-[11px] text-primary">{node.node}</td>
                      <td className="font-medium">{node.location}</td>
                      <td className="font-mono text-[11px]">{node.degree}</td>
                      <td className="font-mono text-[11px] text-muted">{node.betweenness}</td>
                      <td className="text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            node.status === "Critical" ? "text-danger" : "text-warning"
                          }`}
                        >
                          <span className="status-dot" aria-hidden="true" />
                          {node.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="panel" aria-labelledby="connectivity-heading">
          <div className="panel-head">
            <h2 id="connectivity-heading" className="panel-title">
              Connectivity
            </h2>
            <span className="panel-meta">Current graph</span>
          </div>

          <div className="p-4">
            <p className="text-[11px] text-muted">Connected components</p>
            <p className="mt-1 font-mono text-[26px] font-semibold leading-none tracking-tight text-foreground">
              {graphMetrics.connectedComponents}
            </p>
            <p
              className={`mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium ${
                isConnected ? "text-success" : "text-warning"
              }`}
            >
              <span className="status-dot" aria-hidden="true" />
              {isConnected ? "Fully connected" : "Disjoint subgraphs present"}
            </p>

            <dl className="mt-4 divide-y divide-border/70 border-t border-border">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[11px] text-muted">Nodes</dt>
                <dd className="font-mono text-[11px] font-medium text-foreground">
                  {graphMetrics.nodesCount}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[11px] text-muted">Edges</dt>
                <dd className="font-mono text-[11px] font-medium text-foreground">
                  {graphMetrics.edgesCount}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[11px] text-muted">Average degree</dt>
                <dd className="font-mono text-[11px] font-medium text-foreground">
                  {graphMetrics.avgDegree}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[11px] text-muted">Density</dt>
                <dd className="font-mono text-[11px] font-medium text-foreground">
                  {graphMetrics.density}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </>
  );
}
