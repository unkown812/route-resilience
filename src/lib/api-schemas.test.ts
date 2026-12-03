import test from "node:test";
import assert from "node:assert/strict";
import { healRequestSchema, simulateRequestSchema, uploadRequestSchema } from "./api-schemas.ts";

test("heal request supplies safe defaults", () => {
  const parsed = healRequestSchema.parse({});
  assert.deepEqual(parsed, { method: "dsu", threshold: 45, strength: 75 });
});

test("heal request rejects unknown methods", () => {
  const result = healRequestSchema.safeParse({ method: "dijkstra" });
  assert.equal(result.success, false);
});

test("heal request rejects out-of-range thresholds", () => {
  const result = healRequestSchema.safeParse({ threshold: 500 });
  assert.equal(result.success, false);
});

test("simulate request coerces numeric strings and clamps range", () => {
  const parsed = simulateRequestSchema.parse({ disaster: "flood", intensity: "80" });
  assert.equal(parsed.intensity, 80);

  assert.equal(simulateRequestSchema.safeParse({ intensity: 101 }).success, false);
  assert.equal(simulateRequestSchema.safeParse({ intensity: -1 }).success, false);
});

test("simulate request rejects unknown disasters", () => {
  const result = simulateRequestSchema.safeParse({ disaster: "earthquake" });
  assert.equal(result.success, false);
});

test("upload request rejects non-image names", () => {
  const result = uploadRequestSchema.safeParse({ name: "report.pdf" });
  assert.equal(result.success, false);
});

test("upload request accepts image names and trims whitespace", () => {
  const parsed = uploadRequestSchema.parse({ name: "  patch.tif  " });
  assert.equal(parsed.name, "patch.tif");
});
