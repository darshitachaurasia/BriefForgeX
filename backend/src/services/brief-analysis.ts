import { hasExactEvidence } from "@bfx/shared";
import type { BriefAnalysis, BriefAnalyzeRequest } from "@bfx/shared";
import { RequestError } from "../errors/request-error.js";
import type { BriefProvider } from "../integrations/nvidia-nim.js";

export class BriefAnalysisService {
  constructor(private readonly provider: BriefProvider) {}

  async analyze(
    input: BriefAnalyzeRequest,
    signal?: AbortSignal,
  ): Promise<BriefAnalysis> {
    const result = await this.provider.analyze(
      input.title,
      input.request,
      signal,
    );
    if (result.projectTitle !== input.title) {
      throw new RequestError(
        502,
        "AI_INVALID_RESPONSE",
        "AI output changed the project title",
      );
    }

    if (!hasExactEvidence(result, input.request)) {
      throw new RequestError(
        502,
        "AI_INVALID_SOURCE",
        "AI output changed the request or contained an unverifiable quote",
      );
    }
    return result;
  }
}
