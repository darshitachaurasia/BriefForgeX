import type {
  ApiResponse,
  CreateProject,
  SharedProject,
  SyncProject,
} from "@bfx/shared";
import { SharedProjectSchema } from "@bfx/shared";

export class ProjectApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function origin() {
  return import.meta.env.VITE_API_ORIGIN ?? "http://localhost:3000";
}

async function readResponse<T>(
  response: Response,
  validate: (value: unknown) => T,
): Promise<T> {
  const body = (await response.json()) as ApiResponse<T>;
  if (!response.ok) {
    if ("error" in body) {
      throw new ProjectApiError(body.error.code, body.error.message);
    }
    throw new ProjectApiError("API_ERROR", "Project request failed");
  }
  if (!("data" in body)) {
    throw new ProjectApiError("INVALID_RESPONSE", "Invalid project response");
  }
  return validate(body.data);
}

function validateSharedProject(value: unknown): SharedProject {
  const parsed = SharedProjectSchema.safeParse(value);
  if (!parsed.success) {
    throw new ProjectApiError(
      "INVALID_RESPONSE",
      "The server returned an invalid project",
    );
  }
  return parsed.data;
}

export async function createSharedProject(
  input: CreateProject,
): Promise<SharedProject> {
  const response = await fetch(new URL("/api/v1/projects", origin()), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readResponse(response, validateSharedProject);
}

export async function syncSharedProject(
  id: string,
  input: SyncProject,
): Promise<SharedProject> {
  const response = await fetch(
    new URL(`/api/v1/projects/${encodeURIComponent(id)}`, origin()),
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
  return readResponse(response, validateSharedProject);
}

export async function getSharedProject(id: string): Promise<SharedProject> {
  const response = await fetch(
    new URL(`/api/v1/projects/${encodeURIComponent(id)}`, origin()),
  );
  return readResponse(response, validateSharedProject);
}
