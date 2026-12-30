import { Router } from "express";
import { getHealth } from "../controllers/health.js";
import { validateHealth } from "../validators/health.js";
import type { BriefAnalysisService } from "../services/brief-analysis.js";
import { validateBriefAnalyze } from "../validators/brief.js";
import { createBriefController } from "../controllers/briefs.js";
export function createApiRouter(service: BriefAnalysisService) {
  const apiRouter = Router();
  apiRouter.get("/health", validateHealth, getHealth);
  apiRouter.post(
    "/briefs/analyze",
    validateBriefAnalyze,
    createBriefController(service),
  );
  // Keep project persistence private until ownership checks are implemented.
  return apiRouter;
}
