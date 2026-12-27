import { afterEach, vi, test, expect } from "vitest";
import { fetchHealth } from "./health";
afterEach(() => {
  vi.unstubAllGlobals();
});
test("rejects unexpected health payloads", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ status: "ok" }));
  await expect(fetchHealth(new AbortController().signal)).rejects.toThrow(
    "Invalid health response",
  );
});
