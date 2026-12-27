import { z } from "zod";
import type { RequestHandler } from "express";
import { RequestError } from "../errors/request-error.js";
const query = z.strictObject({});
export const validateHealth: RequestHandler = (req, _res, next) => {
  if (!query.safeParse(req.query).success)
    throw new RequestError(
      400,
      "INVALID_QUERY",
      "Health accepts no query parameters",
    );
  next();
};
