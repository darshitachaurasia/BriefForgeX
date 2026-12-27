import { z } from "zod";
const origin = z
  .url({ protocol: /^https?$/ })
  .refine((value) => URL.canParse(value) && new URL(value).origin === value);
const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CLIENT_ORIGIN: origin.default("http://localhost:5173"),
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
