import express from "express";
import helmet from "helmet";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { apiRouter } from "./routes/api.js";
import { handleError, notFound } from "./middleware/errors.js";
export function createApp(clientOrigin: string) {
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
  app.use("/api/v1", apiRouter);
  app.use(notFound, handleError);
  return app;
}
