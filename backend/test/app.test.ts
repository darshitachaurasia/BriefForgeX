import { test, expect, afterAll } from "vitest";
import { createApp } from "../src/app.js";
import { readEnvironment } from "../src/config/environment.js";
import { once } from "node:events";
const origin = "http://localhost:5173";
const server = createApp(origin).listen(0, "127.0.0.1");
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
