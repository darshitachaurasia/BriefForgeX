import { afterEach, expect, test, vi } from "vitest";
import { analyzeBrief, BriefApiError } from "./briefs";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("rejects malformed brief API payloads", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ data: { summary: "missing fields" } })),
  );
  await expect(
    analyzeBrief(
      { title: "Event website", request: "Build an event website." },
      new AbortController().signal,
    ),
  ).rejects.toBeInstanceOf(BriefApiError);
});

test("maps centralized API errors", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json(
        { error: { code: "AI_RATE_LIMITED", message: "Retry later" } },
        { status: 429 },
      ),
    ),
  );
  await expect(
    analyzeBrief(
      { title: "Event website", request: "Build an event website." },
      new AbortController().signal,
    ),
  ).rejects.toMatchObject({ code: "AI_RATE_LIMITED", message: "Retry later" });
});
