import type { Health } from "@bfx/shared";
export async function fetchHealth(signal: AbortSignal): Promise<Health> {
  const origin = import.meta.env.VITE_API_ORIGIN ?? "http://localhost:3000";
  const response = await fetch(new URL("/api/v1/health", origin), { signal });
  if (!response.ok) throw new Error("Health check failed");
  const body: unknown = await response.json();
  if (
    body &&
    typeof body === "object" &&
    "data" in body &&
    body.data &&
    typeof body.data === "object" &&
    "status" in body.data &&
    body.data.status === "ok"
  )
    return { status: body.data.status };
  throw new Error("Invalid health response");
}
