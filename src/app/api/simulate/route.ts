import { NextResponse } from "next/server";
import {
  simulateRequestSchema,
  type DisasterType,
  type SimulationRecommendation,
} from "@/lib/api-schemas";
import { parseJsonBody } from "@/lib/http";
import { alternativePath, baselinePath } from "@/lib/network";

const impactFactors: Record<DisasterType, number> = {
  flood: 0.45,
  closure: 0.35,
  accident: 0.2,
  construction: 0.15,
};

const affectedEdgesByDisaster: Record<DisasterType, string[]> = {
  flood: ["E1", "E3"],
  closure: ["E2"],
  accident: ["E4"],
  construction: ["E9"],
};

const recommendationsByDisaster: Record<DisasterType, SimulationRecommendation[]> = {
  flood: [
    {
      title: "Dynamic rerouting",
      desc: "Divert light vehicular traffic from the Western Express Connector to the Kalina Flyover.",
      priority: "high",
    },
    {
      title: "Infrastructure reinforcement",
      desc: "Place GIS-guided sandbag walls along the Kurla Flyover underpass.",
      priority: "medium",
    },
    {
      title: "Emergency evacuation corridor",
      desc: "Reserve the healed Vikhroli-East link exclusively for disaster response teams.",
      priority: "high",
    },
  ],
  accident: [
    {
      title: "Incident clearance",
      desc: "Dispatch recovery units to the Eastern Express Highway and reopen a single lane first.",
      priority: "high",
    },
    {
      title: "Traffic diversion",
      desc: "Route inbound traffic through the Santa Cruz-Chembur Link Road until the lane reopens.",
      priority: "medium",
    },
  ],
  closure: [
    {
      title: "Signed detour",
      desc: "Publish a signed detour via the BKC Road and LBS Marg Connector.",
      priority: "high",
    },
    {
      title: "Access permit review",
      desc: "Confirm emergency and medical vehicles retain access through the closure zone.",
      priority: "medium",
    },
  ],
  construction: [
    {
      title: "Lane scheduling",
      desc: "Restrict works to off-peak hours on the Santacruz-Chembur Link Road.",
      priority: "medium",
    },
    {
      title: "Capacity monitoring",
      desc: "Track queue length at the BKC Expressway Connector and adjust signal timing.",
      priority: "low",
    },
  ],
};

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, simulateRequestSchema);

  if (!parsed.ok) {
    return parsed.response;
  }

  const { disaster, intensity } = parsed.data;

  // Simulate pathfinding calculations
  await new Promise((resolve) => setTimeout(resolve, 900));

  const baseResilience = 82.4;
  const impactFactor = impactFactors[disaster];
  const resilienceIndex = Math.max(15, +(baseResilience - intensity * impactFactor).toFixed(1));
  const totalDelayPct = Math.round(intensity * impactFactor * 2.5);
  const criticalRoadsCount = Math.round(intensity / 10) + 2;

  return NextResponse.json({
    success: true,
    disaster,
    intensity,
    result: {
      resilienceIndex,
      totalDelayPct,
      criticalRoadsCount,
      altRoutesFound: 2,
      affectedEdges: affectedEdgesByDisaster[disaster],
      baselinePath,
      alternativePath,
      recommendations: recommendationsByDisaster[disaster],
    },
    message: `Disaster simulation completed. Network metrics updated for intensity: ${intensity}%.`,
  });
}
