import express from "express";
import helmet from "helmet";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { createApiRouter } from "./routes/api.js";
import { handleError, notFound } from "./middleware/errors.js";
import type { BriefAnalysisService } from "./services/brief-analysis.js";
export function createApp(
  clientOrigin: string,
  briefService: BriefAnalysisService,
) {
  const app = express();
  app.use(
    pinoHttp({
      serializers: {
        req: (req) => ({ id: req.id, method: req.method }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  );
  app.use(
    helmet(),
    cors({ origin: clientOrigin }),
    express.json({ limit: "100kb" }),
  );
  app.use("/api/v1", createApiRouter(briefService));
  app.use(notFound, handleError);
  return app;
}
