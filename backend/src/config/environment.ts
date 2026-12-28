import { z } from "zod";
export const defaultNvidiaModel = "nvidia/nemotron-3.5-lightning-30b-a3b";
const origin = z
  .url({ protocol: /^https?$/ })
  .refine((value) => URL.canParse(value) && new URL(value).origin === value);
const optionalSetting = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);
const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CLIENT_ORIGIN: origin.default("http://localhost:5173"),
  NVIDIA_API_KEY: optionalSetting,
  NVIDIA_API_BASE_URL: z
    .string()
    .trim()
    .url()
    .default("https://integrate.api.nvidia.com/v1"),
  NVIDIA_MODEL: z.string().trim().min(1).default(defaultNvidiaModel),
  NVIDIA_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1_000)
    .max(240_000)
    .default(240_000),
  DATABASE_URL: optionalSetting,
});
export function readEnvironment(env: NodeJS.ProcessEnv) {
  const result = schema.safeParse(env);
  if (!result.success)
    throw new Error(
      "Invalid environment variables: " +
        result.error.issues.map((issue) => issue.path.join(".")).join(", "),
    );
  return result.data;
}
