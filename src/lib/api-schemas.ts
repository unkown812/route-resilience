import { z } from "zod";
import { ALLOWED_IMAGE_EXTENSIONS } from "./uploads.ts";

export const disasterSchema = z.enum(["flood", "accident", "closure", "construction"]);

export type DisasterType = z.infer<typeof disasterSchema>;

export type RecommendationPriority = "high" | "medium" | "low";

export interface SimulationRecommendation {
  title: string;
  desc: string;
  priority: RecommendationPriority;
}

const imageFileName = z
  .string()
  .trim()
  .min(1, "A file name is required.")
  .max(255, "The file name must be 255 characters or fewer.")
  .refine(
    (name) => ALLOWED_IMAGE_EXTENSIONS.some((extension) => name.toLowerCase().endsWith(extension)),
    `File must use one of these extensions: ${ALLOWED_IMAGE_EXTENSIONS.join(", ")}.`
  );

export const uploadRequestSchema = z.object({
  name: imageFileName,
  size: z.string().trim().min(1).max(32).optional(),
});

export const healRequestSchema = z.object({
  method: z.enum(["dsu", "mst"]).default("dsu"),
  threshold: z.coerce.number().int().min(10).max(100).default(45),
  strength: z.coerce.number().int().min(10).max(100).default(75),
});

export const simulateRequestSchema = z.object({
  disaster: disasterSchema.default("flood"),
  intensity: z.coerce.number().int().min(0).max(100).default(50),
});

export type UploadRequest = z.infer<typeof uploadRequestSchema>;
export type HealRequest = z.infer<typeof healRequestSchema>;
export type SimulateRequest = z.infer<typeof simulateRequestSchema>;
