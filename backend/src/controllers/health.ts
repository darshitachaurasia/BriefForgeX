import type { RequestHandler } from "express";
import type { ApiResponse, Health } from "@bfx/shared";
export const getHealth: RequestHandler<unknown, ApiResponse<Health>> = (
  _req,
  res,
) => {
  res.json({ data: { status: "ok" } });
};
