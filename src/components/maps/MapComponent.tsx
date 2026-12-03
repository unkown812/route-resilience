"use client";

import React, { useState, useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Circle,
  ZoomControl,
  ScaleControl,
  useMap,
} from "react-leaflet";
import { Compass, Map as MapIcon, Navigation, Ruler, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import {
  alternativePath,
  baselinePath,
  healedNetworkEdges,
  networkEdges,
  networkNodes,
  networkStats,
  nodeCoordinates,
} from "@/lib/network";

interface MapComponentProps {
  showRoads?: boolean;
  showCriticalNodes?: boolean;
  showHeatmap?: boolean;
  showAlternativeRoutes?: boolean;
  showDisconnectedRoads?: boolean;
}

interface MapEventsTrackerProps {
  measureMode: boolean;
  setCoords: React.Dispatch<React.SetStateAction<{ lat: number; lng: number }>>;
  setMeasurePoints: React.Dispatch<React.SetStateAction<L.LatLng[]>>;
  setMeasuredDistance: React.Dispatch<React.SetStateAction<number | null>>;
}

function MapEventsTracker({
  measureMode,
  setCoords,
  setMeasurePoints,
  setMeasuredDistance,
}: MapEventsTrackerProps) {
  const map = useMap();

  useEffect(() => {
    const onMouseMove = (e: L.LeafletMouseEvent) => {
      setCoords({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) });
    };

    const onClick = (e: L.LeafletMouseEvent) => {
      if (!measureMode) return;
      setMeasurePoints((prev) => {
        const updated = [...prev, e.latlng];
        if (updated.length > 1) {
          let dist = 0;
          for (let i = 0; i < updated.length - 1; i++) {
            dist += updated[i].distanceTo(updated[i + 1]);
          }
          setMeasuredDistance(+(dist / 1000).toFixed(2));
        }
        return updated;
      });
    };

    map.on("mousemove", onMouseMove);
    map.on("click", onClick);

    return () => {
      map.off("mousemove", onMouseMove);
      map.off("click", onClick);
    };
  }, [map, measureMode, setCoords, setMeasurePoints, setMeasuredDistance]);

  return null;
}

export default function MapComponent({
  showRoads = true,
  showCriticalNodes = true,
  showHeatmap = false,
  showAlternativeRoutes = false,
  showDisconnectedRoads = true,
}: MapComponentProps) {
  const { selectedDisaster, disasterIntensity, disasterCoordinates } = useAppStore();
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 19.076,
    lng: 72.8777,
  });
  const [activeLayer, setActiveLayer] = useState<"satellite" | "streets">("satellite");
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<L.LatLng[]>([]);
  const [measuredDistance, setMeasuredDistance] = useState<number | null>(null);

  const roadEdges = networkEdges
    .filter((edge) => !edge.isolated)
    .map((edge) => ({
      from: nodeCoordinates[edge.from],
      to: nodeCoordinates[edge.to],
      critical: edge.critical,
    }));

  const disconnectedEdges = networkEdges
    .filter((edge) => edge.isolated)
    .map((edge) => ({
      from: nodeCoordinates[edge.from],
      to: nodeCoordinates[edge.to],
    }));

  const healedEdges = healedNetworkEdges.map((edge) => ({
    from: nodeCoordinates[edge.from],
    to: nodeCoordinates[edge.to],
  }));

  const createMarkerIcon = (type: string, isCritical: boolean) => {
    const fill = type === "isolated" ? "bg-[#71717a]" : isCritical ? "bg-danger" : "bg-primary";
    const halo =
      type === "isolated" ? "bg-[#71717a]/15" : isCritical ? "bg-danger/20" : "bg-primary/15";

    return L.divIcon({
      html: `
        <div class="relative flex h-4 w-4 items-center justify-center">
          <span class="absolute h-4 w-4 rounded-full ${halo}"></span>
          <span class="relative h-2.5 w-2.5 rounded-full border-2 border-white ${fill}"></span>
        </div>
      `,
      className: "custom-leaflet-icon",
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });
  };

  return (
    <div
      role="region"
      aria-label="Road network map of the Mumbai Metropolitan Region"
      className="relative flex h-full w-full flex-col overflow-hidden rounded-md border border-border bg-[#d6d3cc]"
    >
      <p className="sr-only">
        Map showing {networkStats.nodeCount} road nodes and {networkStats.linkCount} links.{" "}
        {networkStats.criticalNodeCount} nodes are critical bottlenecks, and{" "}
        {networkStats.isolatedComponentCount} components are isolated. Use the layer and measure
        controls to inspect the network.
      </p>

      <div className="relative w-full flex-1">
        <MapContainer
          center={[19.076, 72.8777]}
          zoom={13}
          zoomControl={false}
          className="h-full w-full"
        >
          <MapEventsTracker
            measureMode={measureMode}
            setCoords={setCoords}
            setMeasurePoints={setMeasurePoints}
            setMeasuredDistance={setMeasuredDistance}
          />

          {activeLayer === "satellite" ? (
            <TileLayer
              attribution="Esri World Imagery"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          ) : (
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          )}

          {showRoads &&
            roadEdges.map((edge, index) => (
              <Polyline
                key={index}
                positions={[edge.from as [number, number], edge.to as [number, number]]}
                pathOptions={{
                  color: edge.critical ? "#1d4ed8" : "#52525b",
                  weight: edge.critical ? 4 : 2.5,
                  opacity: 0.9,
                }}
              />
            ))}

          {showDisconnectedRoads &&
            disconnectedEdges.map((edge, index) => (
              <Polyline
                key={index}
                positions={[edge.from as [number, number], edge.to as [number, number]]}
                pathOptions={{
                  color: "#71717a",
                  weight: 3,
                  dashArray: "5,5",
                  opacity: 0.9,
                }}
              />
            ))}

          {showDisconnectedRoads &&
            healedEdges.map((edge, index) => (
              <Polyline
                key={index}
                positions={[edge.from as [number, number], edge.to as [number, number]]}
                pathOptions={{
                  color: "#b45309",
                  weight: 3.5,
                  dashArray: "4,4",
                  opacity: 0.95,
                }}
              />
            ))}

          {showAlternativeRoutes && selectedDisaster && (
            <>
              <Polyline
                positions={baselinePath as [number, number][]}
                pathOptions={{
                  color: "#b91c1c",
                  weight: 4,
                  opacity: 0.65,
                  dashArray: "7,6",
                }}
              />
              <Polyline
                positions={alternativePath as [number, number][]}
                pathOptions={{ color: "#15803d", weight: 5, opacity: 0.9 }}
              />
            </>
          )}

          {showHeatmap &&
            networkNodes
              .filter((n) => n.critical)
              .map((node, index) => (
                <Circle
                  key={index}
                  center={[node.lat, node.lng]}
                  radius={500}
                  pathOptions={{
                    fillColor: "#b91c1c",
                    fillOpacity: 0.16,
                    color: "transparent",
                  }}
                />
              ))}

          {selectedDisaster && disasterCoordinates && (
            <Circle
              center={disasterCoordinates}
              radius={disasterIntensity * 10}
              pathOptions={{
                fillColor: "#b91c1c",
                fillOpacity: 0.22,
                color: "#b91c1c",
                weight: 1.5,
                dashArray: "4,4",
              }}
            />
          )}

          {showCriticalNodes &&
            networkNodes.map((node) => (
              <Marker
                key={node.id}
                position={[node.lat, node.lng]}
                icon={createMarkerIcon(node.type, node.critical)}
                bubblingMouseEvents={false}
              >
                <Popup className="custom-popup">
                  <div className="min-w-44 select-none p-0.5">
                    <p className="mb-1 text-[12px] font-semibold text-foreground">{node.label}</p>
                    <dl className="flex flex-col gap-0.5 font-mono text-[10px] text-muted">
                      <div className="flex justify-between gap-3">
                        <dt>ID</dt>
                        <dd className="text-foreground">{node.id}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt>Type</dt>
                        <dd className="capitalize text-foreground">{node.type}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt>Coords</dt>
                        <dd className="text-foreground">
                          {node.lat.toFixed(4)}, {node.lng.toFixed(4)}
                        </dd>
                      </div>
                    </dl>
                    {node.critical && (
                      <p className="mt-1.5 flex items-center gap-1 border-t border-border pt-1.5 text-[10px] font-medium text-danger">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        Critical bottleneck
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}

          {measureMode && measurePoints.length > 0 && (
            <>
              {measurePoints.map((pt, i) => (
                <Circle
                  key={i}
                  center={pt}
                  radius={10}
                  pathOptions={{ color: "#1d4ed8", fillColor: "#1d4ed8", fillOpacity: 1 }}
                />
              ))}
              {measurePoints.length > 1 && (
                <Polyline
                  positions={measurePoints}
                  pathOptions={{ color: "#1d4ed8", weight: 2.5, dashArray: "4,4" }}
                />
              )}
            </>
          )}

          <ZoomControl position="topleft" />
          <ScaleControl position="bottomleft" />
        </MapContainer>

        <div className="absolute right-3 top-3 z-[1000] flex flex-col items-end gap-2 select-none">
          <div
            className="flex rounded-md border border-border bg-surface p-0.5"
            role="group"
            aria-label="Base layer"
          >
            <button
              type="button"
              aria-pressed={activeLayer === "satellite"}
              onClick={() => setActiveLayer("satellite")}
              className={`flex h-7 items-center gap-1.5 rounded-sm px-2 text-[11px] font-medium transition-colors ${
                activeLayer === "satellite"
                  ? "bg-primary text-on-primary"
                  : "text-muted hover:bg-surface-subtle hover:text-foreground"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Satellite
            </button>
            <button
              type="button"
              aria-pressed={activeLayer === "streets"}
              onClick={() => setActiveLayer("streets")}
              className={`flex h-7 items-center gap-1.5 rounded-sm px-2 text-[11px] font-medium transition-colors ${
                activeLayer === "streets"
                  ? "bg-primary text-on-primary"
                  : "text-muted hover:bg-surface-subtle hover:text-foreground"
              }`}
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              Streets
            </button>
          </div>

          <button
            type="button"
            aria-pressed={measureMode}
            onClick={() => {
              setMeasureMode((on) => !on);
              if (measureMode) {
                setMeasurePoints([]);
                setMeasuredDistance(null);
              }
            }}
            className={`flex h-8 items-center gap-1.5 rounded-md border bg-surface px-2.5 text-[11px] font-medium transition-colors ${
              measureMode
                ? "border-primary text-primary"
                : "border-border text-foreground hover:bg-surface-subtle"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
            {measureMode ? "Cancel measure" : "Measure"}
          </button>

          {measureMode && measuredDistance !== null && (
            <div className="max-w-52 rounded-md border border-white/10 bg-rail p-2.5 font-mono text-[11px] text-white">
              <p className="text-[10px] uppercase tracking-[0.1em] text-rail-muted">
                Measured distance
              </p>
              <p className="mt-0.5 text-[13px] font-semibold">{measuredDistance} km</p>
              <p className="mt-1 text-[10px] leading-4 text-rail-muted">
                Click the map to add points
              </p>
            </div>
          )}
        </div>

        <div className="absolute bottom-3 right-3 z-[1000] flex items-center gap-2.5 rounded-md border border-white/10 bg-rail/95 px-2.5 py-1 font-mono text-[10px] text-white select-none">
          <span className="flex items-center gap-1 text-rail-muted">
            <Compass className="h-3 w-3" aria-hidden="true" />
            WGS-84
          </span>
          <span>{coords.lat.toFixed(6)}</span>
          <span>{coords.lng.toFixed(6)}</span>
        </div>
      </div>
    </div>
  );
}
