import { describe, expect, it } from "vitest";
import type { CreateProject, SharedProject, SyncProject } from "@bfx/shared";
import type { ProjectRepository } from "../src/repositories/project-repository.js";
import { ProjectService } from "../src/services/project-service.js";

class InMemoryProjectRepository implements ProjectRepository {
  private readonly projects = new Map<string, SharedProject>();

  async list(): Promise<SharedProject[]> {
    return [...this.projects.values()];
  }

  async findById(id: string): Promise<SharedProject | null> {
    return this.projects.get(id) ?? null;
  }

  async create(input: CreateProject): Promise<SharedProject> {
    const now = new Date().toISOString();
    const project: SharedProject = {
      id: `project-${this.projects.size + 1}`,
      title: input.title,
      originalRequest: input.originalRequest,
      summary: input.summary,
      status: "draft",
      revision: 1,
      approved: false,
      requirements: [],
      clarifications: [],
      design: null,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(project.id, project);
    return project;
  }

  async sync(id: string, input: SyncProject): Promise<SharedProject> {
    const current = this.projects.get(id);
    if (!current) throw new Error("Project not found");
    const project: SharedProject = {
      ...current,
      title: input.title,
      originalRequest: input.originalRequest,
      summary: input.summary,
      status: input.status ?? current.status,
      approved: input.approved ?? current.approved,
      revision: input.approved ? current.revision : current.revision + 1,
      requirements: input.requirements,
      clarifications: input.clarifications,
      design: input.design,
      updatedAt: new Date().toISOString(),
    };
    this.projects.set(id, project);
    return project;
  }

  async approve(id: string): Promise<SharedProject> {
    const current = this.projects.get(id);
    if (!current) throw new Error("Project not found");
    const project = {
      ...current,
      approved: true,
      status: "approved" as const,
      updatedAt: new Date().toISOString(),
    };
    this.projects.set(id, project);
    return project;
  }

  async delete(id: string): Promise<void> {
    this.projects.delete(id);
  }
}

describe("ProjectService", () => {
  it("creates and synchronizes a shared project", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());
    const project = await service.create({
      title: "Event website",
      originalRequest: "Build an event website with registration.",
      summary: "Event registration website",
    });
    const synced = await service.sync(project.id, {
      title: "Event website",
      originalRequest: "Build an event website with registration.",
      summary: "Event registration website",
      status: "needs_clarification",
      approved: false,
      requirements: [
        {
          id: "r1",
          name: "Registration",
          quote: "with registration",
          kind: "confirmed",
        },
      ],
      clarifications: [
        {
          id: "q1",
          question: "What fields are required?",
          answer: null,
          sourceQuote: "with registration",
          reason: "Fields are not listed.",
        },
      ],
      design: {
        blocks: [],
        selected: "",
        device: "desktop",
      },
    });
    expect(synced.revision).toBe(2);
    expect(synced.requirements).toHaveLength(1);
    expect(synced.clarifications).toHaveLength(1);
  });

  it("returns not found for unknown projects", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());
    await expect(service.get("missing")).rejects.toMatchObject({
      code: "PROJECT_NOT_FOUND",
    });
  });

  it("records approval for the current revision", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());
    const project = await service.create({
      title: "Event website",
      originalRequest: "Build an event website.",
      summary: "",
    });
    const approved = await service.approve(project.id);
    expect(approved.approved).toBe(true);
    expect(approved.status).toBe("approved");
  });
});

it("clears stale approval flags when saving edits", async () => {
  const service = new ProjectService(new InMemoryProjectRepository());
  const created = await service.create({
    title: "Library",
    originalRequest: "Build a library catalog",
    summary: "",
  });
  const approved = await service.approve(created.id);
  const edited = await service.sync(created.id, {
    ...approved,
    summary: "Catalog and search",
  });
  expect(edited).toMatchObject({
    revision: 2,
    status: "draft",
    approved: false,
  });
});
