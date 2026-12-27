import type { RequestHandler } from "express";
import type { BriefAnalysis, BriefAnalyzeRequest } from "@bfx/shared";
import type { BriefAnalysisService } from "../services/brief-analysis.js";

export function createBriefController(
  service: BriefAnalysisService,
): RequestHandler {
  return async (req, res) => {
    const input = req.body as BriefAnalyzeRequest;
    const data: BriefAnalysis = await service.analyze(input);
    res.status(200).json({ data });
  };
}
