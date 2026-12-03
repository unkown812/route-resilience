import { NextResponse } from "next/server";
import { networkEdges, networkNodes } from "@/lib/network";

export async function GET() {
  const nodes = networkNodes.map((node) => ({
    id: node.id,
    lat: node.lat,
    lng: node.lng,
    label: node.label,
    type: node.type,
  }));

  const edges = networkEdges.map((edge) => ({
    id: edge.id,
    from: edge.from,
    to: edge.to,
    weight: edge.weight,
    name: edge.name,
    critical: edge.critical,
  }));

  return NextResponse.json({ success: true, nodes, edges });
}
