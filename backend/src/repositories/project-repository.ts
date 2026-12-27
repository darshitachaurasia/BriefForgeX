import type { CreateProject, SharedProject, SyncProject } from "@bfx/shared";

export interface ProjectRepository {
  list(): Promise<SharedProject[]>;
  findById(id: string): Promise<SharedProject | null>;
  create(input: CreateProject): Promise<SharedProject>;
  sync(id: string, input: SyncProject): Promise<SharedProject>;
  approve(id: string): Promise<SharedProject>;
  delete(id: string): Promise<void>;
}
