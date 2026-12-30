import type {
  ApiResponse,
  BriefAnalysis,
  BriefAnalyzeRequest,
} from "@bfx/shared";
import { BriefAnalysisSchema, hasExactEvidence } from "@bfx/shared";

export class BriefApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function analyzeBrief(
  input: BriefAnalyzeRequest,
  signal: AbortSignal,
): Promise<BriefAnalysis> {
  const origin =
    import.meta.env.VITE_API_ORIGIN ??
    (import.meta.env.PROD ? window.location.origin : "http://localhost:3000");
  const response = await fetch(new URL("/api/v1/briefs/analyze", origin), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  const body = (await response
    .json()
    .catch(() => null)) as ApiResponse<BriefAnalysis> | null;
  if (!body || typeof body !== "object")
    throw new BriefApiError("INVALID_RESPONSE", "Invalid brief response");
  if (!response.ok) {
    if (
      "error" in body &&
      typeof body.error?.code === "string" &&
      typeof body.error.message === "string"
    ) {
      throw new BriefApiError(body.error.code, body.error.message);
    }
    throw new BriefApiError("API_ERROR", "Brief analysis failed");
  }
  if (!("data" in body)) {
    throw new BriefApiError("INVALID_RESPONSE", "Invalid brief response");
  }
  const parsed = BriefAnalysisSchema.safeParse(body.data);
  if (!parsed.success) {
    throw new BriefApiError(
      "INVALID_RESPONSE",
      "The server returned an invalid brief",
    );
  }
  if (
    parsed.data.projectTitle !== input.title ||
    !hasExactEvidence(parsed.data, input.request)
  )
    throw new BriefApiError(
      "AI_INVALID_SOURCE",
      "The brief did not match your request. Please retry or create it manually.",
    );
  return parsed.data;
}
