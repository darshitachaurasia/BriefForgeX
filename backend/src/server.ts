import { createApp } from "./app.js";
import { readEnvironment } from "./config/environment.js";
const config = readEnvironment(process.env);
const server = createApp(config.CLIENT_ORIGIN).listen(config.PORT, () =>
  console.info("API listening on port", config.PORT),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close());
