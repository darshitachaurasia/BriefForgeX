import { test, expect, afterAll } from "vitest";
import { createApp } from "../src/app.js";
import { readEnvironment } from "../src/config/environment.js";
import { once } from "node:events";
import { BriefAnalysisService } from "../src/services/brief-analysis.js";
import type { BriefProvider } from "../src/integrations/nvidia-nim.js";
const origin = "http://localhost:5173";
const provider: BriefProvider = {
  analyze: async (title, request) => ({
    projectTitle: title,
    originalRequest: request,
    summary: "A test project brief.",
    confirmedRequirements: [],
    ambiguousStatements: [],
    missingDecisions: [],
    deliverables: ["Test deliverable"],
    clarificationQuestions: [],
    inferredInformation: [],
  }),
};
const server = createApp(origin, new BriefAnalysisService(provider)).listen(
  0,
  "127.0.0.1",
);
await once(server, "listening");
afterAll(() => server.close());
const address = server.address();
if (!address || typeof address === "string") throw new Error("Missing port");
const url = "http://127.0.0.1:" + address.port + "/api/v1/health";
test("serves health with security headers", async () => {
  const res = await fetch(url, { headers: { Origin: origin } });
  expect(res.status).toBe(200);
  expect(res.headers.get("access-control-allow-origin")).toBe(origin);
  expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  expect(await res.json()).toEqual({ data: { status: "ok" } });
});
test.each([
  ["?unexpected=true", 400, "INVALID_QUERY"],
  ["/missing", 404, "NOT_FOUND"],
] as const)("handles %s", async (path, status, code) => {
  const res = await fetch(url + path);
  expect(res.status).toBe(status);
  expect(await res.json()).toMatchObject({ error: { code } });
});
test("rejects invalid settings", () => {
  expect(() => readEnvironment({ PORT: "0" })).toThrow("PORT");
  expect(() => readEnvironment({ CLIENT_ORIGIN: "*" })).toThrow(
    "CLIENT_ORIGIN",
  );
});

test("analyzes a brief through the injected service", async () => {
  const res = await fetch(addressToApi("briefs/analyze"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
    },
    body: JSON.stringify({
      title: "Event website",
      request: "Build a modern event website quickly, with registration.",
    }),
  });
  expect(res.status).toBe(200);
  expect(await res.json()).toMatchObject({
    data: {
      projectTitle: "Event website",
      originalRequest:
        "Build a modern event website quickly, with registration.",
    },
  });
});

function addressToApi(path: string) {
  if (!address || typeof address === "string") throw new Error("Missing port");
  return `http://127.0.0.1:${address.port}/api/v1/${path}`;
}

test("blank optional settings allow local guest use", () => {
  const config = readEnvironment({ NVIDIA_API_KEY: "", DATABASE_URL: " " });
  expect(config.NVIDIA_API_KEY).toBeUndefined();
  expect(config.DATABASE_URL).toBeUndefined();
});

test("uses the working NVIDIA model and allows for queued responses", () => {
  const config = readEnvironment({});
  expect(config.NVIDIA_MODEL).toBe("nvidia/nemotron-3.5-lightning-30b-a3b");
  expect(config.NVIDIA_TIMEOUT_MS).toBe(240_000);
  expect(readEnvironment({ NVIDIA_TIMEOUT_MS: "5000" }).NVIDIA_TIMEOUT_MS).toBe(
    5000,
  );
});

test.each([
  ["GET", "projects"],
  ["POST", "projects"],
  ["GET", "projects/1"],
  ["PUT", "projects/1"],
  ["DELETE", "projects/1"],
  ["POST", "projects/1/approve"],
])("keeps %s %s private", async (method, path) => {
  const response = await fetch(new URL(path, url), { method });
  expect(response.status).toBe(404);
  expect(await response.json()).toMatchObject({ error: { code: "NOT_FOUND" } });
});
