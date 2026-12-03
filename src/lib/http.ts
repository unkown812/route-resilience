import { NextResponse } from "next/server";
import type { z } from "zod";

export type ParsedBody<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

/**
 * Parse and validate a JSON request body against a Zod schema.
 *
 * Malformed JSON and schema violations both return a 400 response instead of
 * silently falling back to defaults, which previously produced `NaN` metrics
 * for malformed numeric input.
 */
export async function parseJsonBody<S extends z.ZodType>(
  request: Request,
  schema: S
): Promise<ParsedBody<z.infer<S>>> {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Request body must be valid JSON." },
        { status: 400 }
      ),
    };
  }

  const result = schema.safeParse(payload);

  if (!result.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: "Invalid request payload.",
          issues: result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: result.data };
}
