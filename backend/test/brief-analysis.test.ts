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
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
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
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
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
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
      timeoutMs: 5_000,
    });
    await expect(
      provider.analyze("Event website", request),
    ).rejects.toMatchObject({
      code: "AI_INVALID_RESPONSE",
    });
  });
});

it("reports a retired model separately from provider outages", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 410 }));
  const provider = new NvidiaNimProvider({
    apiKey: "test",
    baseUrl: "https://example.org",
    model: "retired",
    timeoutMs: 1000,
  });
  await expect(
    provider.analyze("Event website", request),
  ).rejects.toMatchObject({ code: "AI_MODEL_UNAVAILABLE" });
});
it("times out a stalled response body after receiving the headers", async () => {
  vi.stubGlobal(
    "fetch",
    async (_url: string, { signal }: { signal: AbortSignal }) =>
      new Response(
        new ReadableStream({
          start(controller) {
            signal.addEventListener("abort", () =>
              controller.error(signal.reason),
            );
          },
        }),
      ),
  );
  const provider = new NvidiaNimProvider({
    apiKey: "test",
    baseUrl: "https://example.org",
    model: "test",
    timeoutMs: 30,
  });
  await expect(
    provider.analyze("Event website", request),
  ).rejects.toMatchObject({ code: "AI_TIMEOUT" });
});

it("propagates cancellation through analysis to the upstream request", async () => {
  const abort = new AbortController();
  vi.stubGlobal(
    "fetch",
    async (_url: string, { signal }: { signal: AbortSignal }) => {
      signal.throwIfAborted();
      throw new Error("Expected an aborted signal");
    },
  );
  const provider = new NvidiaNimProvider({
    apiKey: "test",
    baseUrl: "https://example.org",
    model: "test",
    timeoutMs: 1000,
  });
  abort.abort();
  await expect(
    new BriefAnalysisService(provider).analyze(
      { title: "Test", request },
      abort.signal,
    ),
  ).rejects.toMatchObject({ code: "AI_CANCELLED" });
});

it("limits reasoning only for the configured Nemotron model", async () => {
  const fetchMock = vi.fn<
    (url: string, init: RequestInit) => Promise<Response>
  >(async () =>
    Response.json({
      choices: [{ message: { content: JSON.stringify(validAnalysis()) } }],
    }),
  );
  vi.stubGlobal("fetch", fetchMock);
  for (const model of ["nvidia/nemotron-3.5-lightning-30b-a3b", "custom"]) {
    const provider = new NvidiaNimProvider({
      apiKey: "test",
      baseUrl: "https://example.org",
      model,
      timeoutMs: 5000,
    });
    await provider.analyze("Event website", request);
  }
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1].body))).toMatchObject({
    chat_template_kwargs: { enable_thinking: false },
    max_tokens: 3000,
  });
  expect(
    JSON.parse(String(fetchMock.mock.calls[1]?.[1].body)),
  ).not.toHaveProperty("chat_template_kwargs");
});

it("keeps long source text locally without requiring model echoes", async () => {
  const input = {
    title: "Event website",
    request: request.padEnd(19999, "x") + ".",
  };
  const completion = {
    ...validAnalysis(),
    projectTitle: undefined,
    originalRequest: undefined,
  };
  vi.stubGlobal("fetch", async () =>
    Response.json({
      choices: [{ message: { content: JSON.stringify(completion) } }],
    }),
  );
  const service = new BriefAnalysisService(
    new NvidiaNimProvider({
      apiKey: "test",
      baseUrl: "https://example.org",
      model: "test",
      timeoutMs: 1000,
    }),
  );
  expect(await service.analyze(input)).toMatchObject({
    projectTitle: input.title,
    originalRequest: input.request,
  });
});
