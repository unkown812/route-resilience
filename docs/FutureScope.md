# Future Scope

Everything below is **not implemented**. It records where the demo could go, not what it does.

## 1. Real extraction

- Train and serve a road-segmentation model (U-Net / ResNet-50 backbone) instead of returning fixed
  metrics.
- Add topology-aware losses so segmentation outputs stay connected.
- Fuse SAR with multi-spectral imagery to handle cloud occlusion.

## 2. Real graph processing

- Replace the mock healing response with union-find and minimum-spanning-tree implementations.
- Compute degree and betweenness centrality from the actual graph instead of displaying static rows.
- Add a spatial index and PostGIS-backed graph storage for larger networks.

## 3. Live geospatial data

- Overpass API for real OpenStreetMap road vectors.
- Sentinel Hub for cloud-free imagery tiles.
- OpenRouteService or a self-hosted routing engine for real travel times and alternative routes.

## 4. Product hardening

- Authentication and per-user workspaces.
- Persistence for analyses, reports, and uploaded files.
- Real report generation (PDF/GeoJSON) instead of the current inline "demo — no file was written"
  message.
- Component and end-to-end tests; the current suite only covers pure validation helpers.
- Accessibility audit against WCAG 2.1 AA.
- A Content-Security-Policy that accounts for Next.js inline scripts and Leaflet tile origins.

## 5. Deployment

- A maintained container image, if a container deployment is needed.
- Structured logging and error reporting.

Each item requires real backend work; none of it is a configuration toggle in the current codebase.
