export type Coordinate = [number, number];

export type NetworkNodeType = "intersection" | "highway" | "terminal" | "isolated";

export interface NetworkNode {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: NetworkNodeType;
  critical: boolean;
}

export interface NetworkEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  name: string;
  critical: boolean;
  isolated?: boolean;
}

export interface HealedNetworkEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  name: string;
}

/**
 * Single source of truth for the demo road network.
 *
 * Both the mock `/api/graph` route and the Leaflet map render from this data so
 * the API response and the visualisation cannot drift apart.
 */
export const networkNodes: NetworkNode[] = [
  {
    id: "N1",
    lat: 19.076,
    lng: 72.8777,
    label: "Mumbai Central Grid",
    type: "intersection",
    critical: true,
  },
  {
    id: "N2",
    lat: 19.082,
    lng: 72.885,
    label: "Kurla Flyover Junction",
    type: "intersection",
    critical: true,
  },
  {
    id: "N3",
    lat: 19.09,
    lng: 72.89,
    label: "Ghatkopar Arterial",
    type: "highway",
    critical: true,
  },
  {
    id: "N4",
    lat: 19.068,
    lng: 72.87,
    label: "BKC Expressway Connector",
    type: "intersection",
    critical: true,
  },
  {
    id: "N5",
    lat: 19.055,
    lng: 72.86,
    label: "Bandra Ring Link",
    type: "highway",
    critical: false,
  },
  {
    id: "N6",
    lat: 19.048,
    lng: 72.855,
    label: "Worli Sealink Entry",
    type: "terminal",
    critical: true,
  },
  {
    id: "N7",
    lat: 19.07,
    lng: 72.898,
    label: "Chembur Arterial",
    type: "intersection",
    critical: false,
  },
  {
    id: "N8",
    lat: 19.06,
    lng: 72.888,
    label: "Sion Circle",
    type: "intersection",
    critical: true,
  },
  {
    id: "N9",
    lat: 19.04,
    lng: 72.875,
    label: "GTB Nagar Terminal",
    type: "terminal",
    critical: false,
  },
  {
    id: "N10",
    lat: 19.085,
    lng: 72.865,
    label: "Santa Cruz Access",
    type: "highway",
    critical: false,
  },
  {
    id: "N11",
    lat: 19.095,
    lng: 72.875,
    label: "Vikhroli East Isolated",
    type: "isolated",
    critical: false,
  },
  {
    id: "N12",
    lat: 19.098,
    lng: 72.882,
    label: "Powai Bypass Isolated",
    type: "isolated",
    critical: false,
  },
];

export const networkEdges: NetworkEdge[] = [
  {
    id: "E1",
    from: "N1",
    to: "N2",
    weight: 1.2,
    name: "Kurla Link Road",
    critical: true,
  },
  {
    id: "E2",
    from: "N1",
    to: "N4",
    weight: 1.5,
    name: "BKC Road",
    critical: true,
  },
  {
    id: "E3",
    from: "N1",
    to: "N8",
    weight: 2.1,
    name: "LBS Marg Connector",
    critical: false,
  },
  {
    id: "E4",
    from: "N2",
    to: "N3",
    weight: 1.8,
    name: "Eastern Express Highway",
    critical: true,
  },
  {
    id: "E5",
    from: "N4",
    to: "N5",
    weight: 1.6,
    name: "Western Express Connector",
    critical: false,
  },
  {
    id: "E6",
    from: "N5",
    to: "N6",
    weight: 0.9,
    name: "Sealink Access Expressway",
    critical: true,
  },
  {
    id: "E7",
    from: "N7",
    to: "N8",
    weight: 2.3,
    name: "Sion-Panvel Highway",
    critical: false,
  },
  {
    id: "E8",
    from: "N8",
    to: "N9",
    weight: 2.5,
    name: "Sion Terminus Link",
    critical: false,
  },
  {
    id: "E9",
    from: "N4",
    to: "N10",
    weight: 2.0,
    name: "Santacruz-Chembur Link Road",
    critical: false,
  },
  {
    id: "E10",
    from: "N10",
    to: "N2",
    weight: 1.1,
    name: "Kalina Flyover",
    critical: false,
  },
  {
    id: "E11",
    from: "N11",
    to: "N12",
    weight: 0.8,
    name: "Isolated Quarry Road",
    critical: false,
    isolated: true,
  },
];

/** Links created by the mock healing pipeline (DSU / MST). */
export const healedNetworkEdges: HealedNetworkEdge[] = [
  {
    id: "HE1",
    from: "N10",
    to: "N11",
    weight: 1.4,
    name: "AI Healed Link A (DSU-MST)",
  },
  {
    id: "HE2",
    from: "N2",
    to: "N12",
    weight: 1.9,
    name: "AI Healed Link B (DSU-MST)",
  },
];

export const nodeCoordinates: Record<string, Coordinate> = Object.fromEntries(
  networkNodes.map((node) => [node.id, [node.lat, node.lng] as Coordinate])
);

/** Baseline route from Worli Sealink to Ghatkopar. */
export const baselinePath: Coordinate[] = [
  [19.048, 72.855],
  [19.055, 72.86],
  [19.068, 72.87],
  [19.076, 72.8777],
  [19.082, 72.885],
  [19.09, 72.89],
];

/** Alternative route that bypasses N1 and N2. */
export const alternativePath: Coordinate[] = [
  [19.048, 72.855],
  [19.055, 72.86],
  [19.068, 72.87],
  [19.085, 72.865],
  [19.095, 72.875],
  [19.098, 72.882],
  [19.09, 72.89],
];

export const networkStats = {
  nodeCount: networkNodes.length,
  linkCount: networkEdges.filter((edge) => !edge.isolated).length,
  isolatedComponentCount: 2,
  criticalNodeCount: networkNodes.filter((node) => node.critical).length,
} as const;
