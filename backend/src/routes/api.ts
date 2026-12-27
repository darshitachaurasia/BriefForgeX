import { Router } from "express";
import { getHealth } from "../controllers/health.js";
import { validateHealth } from "../validators/health.js";
export const apiRouter = Router();
apiRouter.get("/health", validateHealth, getHealth);
