import type { RequestHandler } from "express";
import {
  CreateProjectSchema,
  SyncProjectSchema,
  SharedProjectSchema,
} from "@bfx/shared";
import { RequestError } from "../errors/request-error.js";

export const validateCreateProject: RequestHandler = (req, _res, next) => {
  const parsed = CreateProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    next(new RequestError(400, "INVALID_BODY", "Invalid project body"));
    return;
  }
  req.body = parsed.data;
  next();
};

export const validateSyncProject: RequestHandler = (req, _res, next) => {
  const parsed = SyncProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    next(
      new RequestError(
        400,
        "INVALID_BODY",
        "Invalid project synchronization body",
      ),
    );
    return;
  }
  req.body = parsed.data;
  next();
};

export const validateProjectId: RequestHandler = (req, _res, next) => {
  const id = req.params.id;
  if (typeof id !== "string" || !/^[-a-zA-Z0-9]{1,100}$/.test(id)) {
    next(new RequestError(400, "INVALID_PROJECT_ID", "Invalid project id"));
    return;
  }
  next();
};

export { SharedProjectSchema };
