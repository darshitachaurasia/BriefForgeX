import type { BriefAnalysis } from "@bfx/shared";
import { BriefAnalysisSchema } from "@bfx/shared";
import { RequestError } from "../errors/request-error.js";

export interface BriefProvider {
  analyze(title: string, request: string): Promise<BriefAnalysis>;
}

export interface NvidiaNimConfig {
  apiKey?: string;
  baseUrl: string;
  model: string;
  timeoutMs: number;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: { content?: string };
  }>;
}

export class NvidiaNimProvider implements BriefProvider {
  constructor(private readonly config: NvidiaNimConfig) {}

  async analyze(title: string, request: string): Promise<BriefAnalysis> {
    if (!this.config.apiKey) {
      throw new RequestError(
        503,
        "AI_NOT_CONFIGURED",
        "NVIDIA_NIM_API_KEY is not configured",
      );
    }

    const prompt = `Analyze the following project request.

Return only a valid JSON object with this exact shape:
{
  "projectTitle": "string",
  "originalRequest": "the exact original request",
  "summary": "string",
  "confirmedRequirements": [{"id":"string","name":"string","quote":"exact substring"}],
  "ambiguousStatements": [{"id":"string","statement":"string","quote":"exact substring","reason":"string"}],
  "missingDecisions": [{"id":"string","decision":"string","whyItMatters":"string"}],
  "deliverables": ["string"],
  "clarificationQuestions": [{"id":"string","question":"string","reason":"string","sourceQuote":"exact substring or null"}],
  "inferredInformation": [{"id":"string","statement":"string","rationale":"string"}]
}

Rules:
- projectTitle must be the supplied title.
- originalRequest must exactly equal the supplied request.
- confirmedRequirements may only include facts explicitly supported by exact request quotes.
- ambiguousStatements must explain vague or contradictory wording and quote exact source text.
- missingDecisions must list decisions absent from the request.
- inferredInformation must be clearly labeled and must never be presented as confirmed.
- clarificationQuestions must not assume an answer.
- Every quote must be an exact substring of the original request.
- If a conflict exists, describe it; do not silently choose a side.

Supplied project title: ${JSON.stringify(title)}
Original request: ${JSON.stringify(request)}
`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);

    let response: Response;
    try {
      response = await fetch(
        `${this.config.baseUrl.replace(/\/$/, "")}/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            model: this.config.model,
            messages: [
              {
                role: "system",
                content:
                  "You are a strict project brief extraction assistant. Never invent evidence or resolve ambiguity.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0,
            response_format: { type: "json_object" },
            stream: false,
          }),
          signal: controller.signal,
        },
      );
    } catch {
      if (controller.signal.aborted) {
        throw new RequestError(
          504,
          "AI_TIMEOUT",
          "NVIDIA NIM request timed out",
        );
      }
      throw new RequestError(
        502,
        "AI_PROVIDER_UNAVAILABLE",
        "NVIDIA NIM could not be reached",
      );
    } finally {
      clearTimeout(timeout);
    }

    if (response.status === 429) {
      throw new RequestError(
        429,
        "AI_RATE_LIMITED",
        "NVIDIA NIM rate limit reached; retry later",
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new RequestError(
        502,
        "AI_PROVIDER_AUTH",
        "NVIDIA NIM authentication failed",
      );
    }
    if (!response.ok) {
      throw new RequestError(
        502,
        "AI_PROVIDER_ERROR",
        `NVIDIA NIM provider returned HTTP ${response.status}`,
      );
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new RequestError(
        502,
        "AI_INVALID_RESPONSE",
        "NVIDIA NIM returned invalid JSON",
      );
    }
    const content = (payload as ChatCompletionResponse).choices?.[0]?.message
      ?.content;
    if (!content) {
      throw new RequestError(
        502,
        "AI_INVALID_RESPONSE",
        "NVIDIA NIM returned no completion content",
      );
    }

    let parsed: unknown;
    try {
      parsed = content.trim().startsWith("```")
        ? JSON.parse(
            content
              .trim()
              .replace(/^```(?:json)?/i, "")
              .replace(/```$/, "")
              .trim(),
          )
        : JSON.parse(content);
    } catch {
      throw new RequestError(
        502,
        "AI_INVALID_RESPONSE",
        "NVIDIA NIM completion was malformed",
      );
    }

    const validated = BriefAnalysisSchema.safeParse(parsed);
    if (!validated.success) {
      throw new RequestError(
        502,
        "AI_INVALID_RESPONSE",
        "NVIDIA NIM output did not match the brief schema",
      );
    }
    return validated.data;
  }
}
