import { createApp } from "./app.js";
import { readEnvironment } from "./config/environment.js";
import { NvidiaNimProvider } from "./integrations/nvidia-nim.js";
import { BriefAnalysisService } from "./services/brief-analysis.js";
const config = readEnvironment(process.env);
const provider = new NvidiaNimProvider({
  ...(config.NVIDIA_API_KEY ? { apiKey: config.NVIDIA_API_KEY } : {}),
  baseUrl: config.NVIDIA_API_BASE_URL,
  model: config.NVIDIA_MODEL,
  timeoutMs: config.NVIDIA_TIMEOUT_MS,
});
const briefService = new BriefAnalysisService(provider);
const server = createApp(config.CLIENT_ORIGIN, briefService).listen(
  config.PORT,
  () => console.info("API listening on port", config.PORT),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close());
