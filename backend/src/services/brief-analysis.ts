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
    if (result.originalRequest !== input.request) {
      throw new RequestError(
        502,
        "AI_INVALID_SOURCE",
        "AI output changed the original request",
      );
    }
    if (result.projectTitle !== input.title) {
      throw new RequestError(
        502,
        "AI_INVALID_RESPONSE",
        "AI output changed the project title",
      );
    }

    const quoteGroups = [
      ...result.confirmedRequirements.map((item) => item.quote),
      ...result.ambiguousStatements.map((item) => item.quote),
      ...result.clarificationQuestions
        .map((item) => item.sourceQuote)
        .filter((quote): quote is string => quote !== null),
    ];
    if (quoteGroups.some((quote) => !input.request.includes(quote))) {
      throw new RequestError(
        502,
        "AI_INVALID_SOURCE",
        "AI output contained a source quote not present in the original request",
      );
    }
    return result;
  }
}
