import { createApp } from "../backend/src/app.js";
import { readEnvironment } from "../backend/src/config/environment.js";
import { NvidiaNimProvider } from "../backend/src/integrations/nvidia-nim.js";
import { BriefAnalysisService } from "../backend/src/services/brief-analysis.js";
const config = readEnvironment(process.env);
const provider = new NvidiaNimProvider({
  ...(config.NVIDIA_API_KEY ? { apiKey: config.NVIDIA_API_KEY } : {}),
  baseUrl: config.NVIDIA_API_BASE_URL,
  model: config.NVIDIA_MODEL,
  timeoutMs: config.NVIDIA_TIMEOUT_MS,
});
const briefService = new BriefAnalysisService(provider);
export default createApp(config.CLIENT_ORIGIN, briefService);
