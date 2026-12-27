import type { RequestHandler } from "express";
import type { CreateProject, SyncProject } from "@bfx/shared";
import type { ProjectService } from "../services/project-service.js";

export function createProjectController(service: ProjectService) {
  const list: RequestHandler = async (_req, res) => {
    res.status(200).json({ data: await service.list() });
  };
  const get: RequestHandler = async (req, res) => {
    const id = req.params.id;
    if (typeof id !== "string") return;
    res.status(200).json({ data: await service.get(id) });
  };
  const create: RequestHandler = async (req, res) => {
    res.status(201).json({
      data: await service.create(req.body as CreateProject),
    });
  };
  const sync: RequestHandler = async (req, res) => {
    const id = req.params.id;
    if (typeof id !== "string") return;
    res.status(200).json({
      data: await service.sync(id, req.body as SyncProject),
    });
  };
  const approve: RequestHandler = async (req, res) => {
    const id = req.params.id;
    if (typeof id !== "string") return;
    res.status(200).json({ data: await service.approve(id) });
  };
  const remove: RequestHandler = async (req, res) => {
    const id = req.params.id;
    if (typeof id !== "string") return;
    await service.delete(id);
    res.status(204).send();
  };
  return { list, get, create, sync, approve, remove };
}
