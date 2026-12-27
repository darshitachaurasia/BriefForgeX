import type {
  ApiResponse,
  BriefAnalysis,
  BriefAnalyzeRequest,
} from "@bfx/shared";
import { BriefAnalysisSchema } from "@bfx/shared";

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
  const origin = import.meta.env.VITE_API_ORIGIN ?? "http://localhost:3000";
  const response = await fetch(new URL("/api/v1/briefs/analyze", origin), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  const body = (await response.json()) as ApiResponse<BriefAnalysis>;
  if (!response.ok) {
    if ("error" in body) {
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
  return parsed.data;
}
