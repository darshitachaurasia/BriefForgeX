import { afterEach, expect, test, vi } from "vitest";
import { createSharedProject, ProjectApiError } from "./projects";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("validates shared project responses", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        data: {
          id: "project-1",
          title: "Event website",
          originalRequest: "Build an event website.",
          summary: "Event website",
          status: "draft",
          revision: 1,
          approved: false,
          requirements: [],
          clarifications: [],
          design: null,
          createdAt: "2026-12-28T00:00:00.000Z",
          updatedAt: "2026-12-28T00:00:00.000Z",
        },
      }),
    ),
  );
  await expect(
    createSharedProject({
      title: "Event website",
      originalRequest: "Build an event website.",
      summary: "Event website",
    }),
  ).resolves.toMatchObject({ id: "project-1" });
});

test("maps project API errors", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json(
        { error: { code: "PROJECT_NOT_FOUND", message: "Project not found" } },
        { status: 404 },
      ),
    ),
  );
  await expect(
    createSharedProject({
      title: "Event website",
      originalRequest: "Build an event website.",
      summary: "",
    }),
  ).rejects.toBeInstanceOf(ProjectApiError);
});
