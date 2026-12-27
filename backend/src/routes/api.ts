import { Router } from "express";
import { getHealth } from "../controllers/health.js";
import { validateHealth } from "../validators/health.js";
import type { BriefAnalysisService } from "../services/brief-analysis.js";
import { validateBriefAnalyze } from "../validators/brief.js";
import { createBriefController } from "../controllers/briefs.js";
import type { ProjectService } from "../services/project-service.js";
import { createProjectController } from "../controllers/projects.js";
import {
  validateCreateProject,
  validateProjectId,
  validateSyncProject,
} from "../validators/projects.js";

export function createApiRouter(
  service: BriefAnalysisService,
  projectService?: ProjectService,
) {
  const apiRouter = Router();
  apiRouter.get("/health", validateHealth, getHealth);
  apiRouter.post(
    "/briefs/analyze",
    validateBriefAnalyze,
    createBriefController(service),
  );
  if (projectService) {
    const projects = createProjectController(projectService);
    apiRouter.get("/projects", projects.list);
    apiRouter.post("/projects", validateCreateProject, projects.create);
    apiRouter.get("/projects/:id", validateProjectId, projects.get);
    apiRouter.put(
      "/projects/:id",
      validateProjectId,
      validateSyncProject,
      projects.sync,
    );
    apiRouter.post(
      "/projects/:id/approve",
      validateProjectId,
      projects.approve,
    );
    apiRouter.delete("/projects/:id", validateProjectId, projects.remove);
  }
  return apiRouter;
}
