import type { CreateProject, SharedProject, SyncProject } from "@bfx/shared";
import { RequestError } from "../errors/request-error.js";
import type { ProjectRepository } from "../repositories/project-repository.js";

export class ProjectService {
  constructor(private readonly repository: ProjectRepository) {}

  list(): Promise<SharedProject[]> {
    return this.repository.list();
  }

  async get(id: string): Promise<SharedProject> {
    const project = await this.repository.findById(id);
    if (!project) {
      throw new RequestError(404, "PROJECT_NOT_FOUND", "Project not found");
    }
    return project;
  }

  create(input: CreateProject): Promise<SharedProject> {
    return this.repository.create(input);
  }

  sync(id: string, input: SyncProject): Promise<SharedProject> {
    return this.get(id).then(() =>
      this.repository.sync(id, {
        ...input,
        approved: false,
        status:
          input.status === "approved" ? "draft" : (input.status ?? "draft"),
      }),
    );
  }

  approve(id: string): Promise<SharedProject> {
    return this.get(id).then(() => this.repository.approve(id));
  }

  async delete(id: string): Promise<void> {
    await this.get(id);
    await this.repository.delete(id);
  }
}
