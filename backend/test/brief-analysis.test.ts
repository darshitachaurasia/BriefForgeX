import { describe, expect, it, vi, afterEach } from "vitest";
import type { BriefAnalysis } from "@bfx/shared";
import { BriefAnalysisService } from "../src/services/brief-analysis.js";
import type { BriefProvider } from "../src/integrations/nvidia-nim.js";
import { NvidiaNimProvider } from "../src/integrations/nvidia-nim.js";

const request = "Build a modern event website quickly, with registration.";

function validAnalysis(overrides: Partial<BriefAnalysis> = {}): BriefAnalysis {
  return {
    projectTitle: "Event website",
    originalRequest: request,
    summary: "Build an event website with registration.",
    confirmedRequirements: [
      {
        id: "r1",
        name: "Event registration",
        quote: "with registration",
      },
    ],
    ambiguousStatements: [
      {
        id: "a1",
        statement: "The website should be modern.",
        quote: "modern",
        reason: "Modern is subjective.",
      },
    ],
    missingDecisions: [
      {
        id: "m1",
        decision: "Registration fields",
        whyItMatters: "The data model depends on the fields.",
      },
    ],
    deliverables: ["Event website"],
    clarificationQuestions: [
      {
        id: "q1",
        question: "Which registration fields are required?",
        reason: "The request does not list fields.",
        sourceQuote: "with registration",
      },
    ],
    inferredInformation: [],
    ...overrides,
  };
}

describe("BriefAnalysisService", () => {
  it("accepts valid evidence-linked AI output", async () => {
    const provider: BriefProvider = {
      analyze: async () => validAnalysis(),
    };
    await expect(
      new BriefAnalysisService(provider).analyze({
        title: "Event website",
        request,
      }),
    ).resolves.toMatchObject({ projectTitle: "Event website" });
  });

  it("rejects fabricated source quotes", async () => {
    const provider: BriefProvider = {
      analyze: async () =>
        validAnalysis({
          confirmedRequirements: [
            { id: "r1", name: "Payments", quote: "accepts credit cards" },
          ],
        }),
    };
    await expect(
      new BriefAnalysisService(provider).analyze({
        title: "Event website",
        request,
      }),
    ).rejects.toMatchObject({ code: "AI_INVALID_SOURCE" });
  });

  it("rejects output that changes the original request", async () => {
    const provider: BriefProvider = {
      analyze: async () =>
        validAnalysis({ originalRequest: "A completely different request" }),
    };
    await expect(
      new BriefAnalysisService(provider).analyze({
        title: "Event website",
        request,
      }),
    ).rejects.toMatchObject({ code: "AI_INVALID_SOURCE" });
  });

  it("supports vague, conflicting, and missing-information output without resolving it", async () => {
    const analysis = validAnalysis({
      ambiguousStatements: [
        {
          id: "a1",
          statement: "The deadline is quick but also not specified.",
          quote: "quickly",
          reason: "Quickly has no concrete date.",
        },
      ],
      missingDecisions: [
        {
          id: "m1",
          decision: "Deadline",
          whyItMatters: "No delivery date is stated.",
        },
      ],
    });
    const provider: BriefProvider = { analyze: async () => analysis };
    const result = await new BriefAnalysisService(provider).analyze({
      title: "Event website",
      request,
    });
    expect(result.missingDecisions).toHaveLength(1);
    expect(result.ambiguousStatements[0]?.reason).toContain("concrete");
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("NvidiaNimProvider", () => {
  it("maps provider failures and malformed output", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ error: "upstream" }, { status: 503 })),
    );
    const provider = new NvidiaNimProvider({
      apiKey: "test-key",
      baseUrl: "https://integrate.api.nvidia.com/v1",
      model: "meta/llama-3.3-70b-instruct",
      timeoutMs: 5_000,
    });
    await expect(
      provider.analyze("Event website", request),
    ).rejects.toMatchObject({
      code: "AI_PROVIDER_ERROR",
    });
  });

  it("maps rate limits", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ error: "limited" }, { status: 429 })),
    );
    const provider = new NvidiaNimProvider({
      apiKey: "test-key",
      baseUrl: "https://integrate.api.nvidia.com/v1",
      model: "meta/llama-3.3-70b-instruct",
      timeoutMs: 5_000,
    });
    await expect(
      provider.analyze("Event website", request),
    ).rejects.toMatchObject({
      code: "AI_RATE_LIMITED",
    });
  });

  it("rejects malformed provider JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          choices: [{ message: { content: "{not json" } }],
        }),
      ),
    );
    const provider = new NvidiaNimProvider({
      apiKey: "test-key",
      baseUrl: "https://integrate.api.nvidia.com/v1",
      model: "meta/llama-3.3-70b-instruct",
      timeoutMs: 5_000,
    });
    await expect(
      provider.analyze("Event website", request),
    ).rejects.toMatchObject({
      code: "AI_INVALID_RESPONSE",
    });
  });
});
