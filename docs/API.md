# API Reference

All routes live under `src/app/api/*` and are Next.js Route Handlers. They are **mock endpoints**:
they validate input, wait briefly, and return fixed demo data. No database, model, or file storage is
involved.

## Conventions

- Requests and responses are JSON (`application/json`).
- Successful responses include `"success": true`.
- A malformed JSON body or a schema violation returns `400` with:

  ```json
  {
    "success": false,
    "error": "Invalid request payload.",
    "issues": [{ "path": "intensity", "message": "Too big: expected number to be <=100" }]
  }
  ```

- Validation lives in `src/lib/api-schemas.ts`; parsing lives in `src/lib/http.ts`.

---

## `POST /api/upload`

Registers an image name in the (fake) spatial database. The request is JSON, not multipart: the
browser validates the selected file and sends only its name and a display size.

**Request**

```json
{ "name": "satellite_patch_mumbai.png", "size": "14.2 MB" }
```

- `name` — required, 1–255 characters, must end in `.png`, `.jpg`, `.jpeg`, `.tif`, `.tiff`, or
  `.webp`.
- `size` — optional display string, max 32 characters.

**Response `200`**

```json
{
  "success": true,
  "fileName": "satellite_patch_mumbai.png",
  "fileSize": "14.2 MB",
  "dimensions": "4096 x 4096 px",
  "sensor": "Sentinel-2 L2A",
  "captureDate": "2026-05-14",
  "bbox": [19.05, 72.85, 19.1, 72.9],
  "message": "Image successfully registered in GIS spatial database"
}
```

---

## `POST /api/segment`

Returns fixed segmentation metrics. Takes no body.

**Response `200`**

```json
{
  "success": true,
  "metrics": {
    "iou": 0.884,
    "dice": 0.912,
    "recall": 0.895,
    "precision": 0.921,
    "inferenceTime": 1.42
  },
  "extractedRoadPixels": "4,188,432 px",
  "roadLengthKm": 42.6,
  "occlusionsCleared": "Clouds: 14%, Shadows: 8%",
  "message": "AI Road Segmentation completed. Extracted road vector mask successfully."
}
```

---

## `POST /api/heal`

Pretends to consolidate disconnected components with a union-find (DSU) or minimum-spanning-tree
(MST) pipeline.

**Request**

```json
{ "method": "dsu", "threshold": 45, "strength": 75 }
```

All fields are optional:

- `method` — `"dsu"` (default) or `"mst"`.
- `threshold` — integer 10–100, default `45`.
- `strength` — integer 10–100, default `75`.

**Response `200`**

```json
{
  "success": true,
  "method": "dsu",
  "threshold": 45,
  "strength": 75,
  "healedEdges": [
    {
      "id": "HE1",
      "from": "N10",
      "to": "N11",
      "weight": 1.4,
      "name": "AI Healed Link A (DSU-MST)",
      "critical": false,
      "healed": true
    }
  ],
  "metrics": {
    "nodesCount": 142,
    "edgesCount": 190,
    "avgDegree": 2.78,
    "density": 0.021,
    "connectedComponents": 1,
    "isolatedNodesResolved": 2
  },
  "message": "Graph healed using DSU pipeline. Connected components consolidated successfully."
}
```

---

## `POST /api/simulate`

Returns a deterministic scenario result derived from the hazard type and intensity.

**Request**

```json
{ "disaster": "flood", "intensity": 50 }
```

- `disaster` — `"flood"` (default), `"accident"`, `"closure"`, or `"construction"`.
- `intensity` — integer 0–100, default `50`. Numeric strings are coerced.

**Response `200`**

```json
{
  "success": true,
  "disaster": "flood",
  "intensity": 50,
  "result": {
    "resilienceIndex": 59.9,
    "totalDelayPct": 56,
    "criticalRoadsCount": 7,
    "altRoutesFound": 2,
    "affectedEdges": ["E1", "E3"],
    "baselinePath": [
      [19.048, 72.855],
      [19.09, 72.89]
    ],
    "alternativePath": [
      [19.048, 72.855],
      [19.09, 72.89]
    ],
    "recommendations": [
      {
        "title": "Dynamic rerouting",
        "desc": "Divert light vehicular traffic from the Western Express Connector to the Kalina Flyover.",
        "priority": "high"
      }
    ]
  },
  "message": "Disaster simulation completed. Network metrics updated for intensity: 50%."
}
```

`recommendations` vary by disaster type. The UI renders them directly.

---

## `GET /api/graph`

Returns the demo road network from `src/lib/network.ts`. The map renders from the same module, so the
two stay in sync.

**Response `200`**

```json
{
  "success": true,
  "nodes": [
    {
      "id": "N1",
      "lat": 19.076,
      "lng": 72.8777,
      "label": "Mumbai Central Grid",
      "type": "intersection"
    }
  ],
  "edges": [
    {
      "id": "E1",
      "from": "N1",
      "to": "N2",
      "weight": 1.2,
      "name": "Kurla Link Road",
      "critical": true
    }
  ]
}
```

The demo network has 12 nodes and 11 edges; 6 nodes are marked critical and 2 are isolated.

---

## `GET /api/report`

Returns fixed report metadata and scenario comparison rows.

**Response `200`**

```json
{
  "success": true,
  "reportId": "REP-2026-MUMBAI",
  "generatedAt": "2026-07-01T00:00:00.000Z",
  "networkMetadata": {
    "location": "Mumbai Metropolitan Region",
    "baselineResilience": 82.4,
    "vulnerableSectors": ["Sion", "Kurla West", "Chembur Highway Segment"],
    "criticalBottlenecks": 6
  },
  "graphStats": {
    "totalRoadsExtractedKm": 145.2,
    "modelAccuracy": { "iou": 0.88, "dice": 0.91 },
    "healedSegmentsCount": 2
  },
  "disasterAnalysis": [
    { "scenario": "Flood (100-year recurrence)", "resilienceScore": 37.4, "delayFactor": "220%" }
  ],
  "geojson": { "type": "FeatureCollection", "features": [] }
}
```

`criticalBottlenecks` is derived from `networkStats` so it cannot drift from the map. `generatedAt`
is the only non-static value in the API layer.
