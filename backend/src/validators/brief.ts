import type { RequestHandler } from "express";
import { BriefAnalyzeRequestSchema } from "@bfx/shared";
import { RequestError } from "../errors/request-error.js";

export const validateBriefAnalyze: RequestHandler = (req, _res, next) => {
  const parsed = BriefAnalyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    next(
      new RequestError(
        400,
        "INVALID_BODY",
        "title and request are required; request must be 10 to 20000 characters",
      ),
    );
    return;
  }
  req.body = parsed.data;
  next();
};
