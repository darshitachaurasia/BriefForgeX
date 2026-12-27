import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiResponse } from "@bfx/shared";
import { RequestError } from "../errors/request-error.js";
export const notFound: RequestHandler = () => {
  throw new RequestError(404, "NOT_FOUND", "Route not found");
};
export const handleError: ErrorRequestHandler<unknown, ApiResponse<never>> = (
  err: unknown,
  req,
  res,
  next,
) => {
  if (res.headersSent) return next(err);
  const status =
    err instanceof RequestError
      ? err.status
      : err instanceof Error &&
          "status" in err &&
          typeof err.status === "number" &&
          [400, 413, 415].includes(err.status)
        ? err.status
        : 500;
  if (status === 500)
    req.log.error(
      { name: err instanceof Error ? err.name : "Unknown" },
      "Request failed",
    );
  const error =
    err instanceof RequestError
      ? { code: err.code, message: err.message }
      : status === 500
        ? { code: "INTERNAL_ERROR", message: "Internal server error" }
        : {
            code: "INVALID_BODY",
            message: "Invalid or unsupported request body",
          };
  res.status(status).json({ error });
};
