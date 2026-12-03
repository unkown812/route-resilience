import { NextResponse } from "next/server";
import { uploadRequestSchema } from "@/lib/api-schemas";
import { parseJsonBody } from "@/lib/http";

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, uploadRequestSchema);

  if (!parsed.ok) {
    return parsed.response;
  }

  const { name, size } = parsed.data;

  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  return NextResponse.json({
    success: true,
    fileName: name,
    fileSize: size ?? "Unknown size",
    dimensions: "4096 x 4096 px",
    sensor: "Sentinel-2 L2A",
    captureDate: "2026-05-14",
    bbox: [19.05, 72.85, 19.1, 72.9],
    message: "Image successfully registered in GIS spatial database",
  });
}
