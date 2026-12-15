import { z } from "zod"

export const parseEnv = <T>(schema: z.ZodType<T>) => {
  const { data, error } = schema.safeParse(process.env)
  return {
    env: (data ?? {}) as T,
    problem: error ? z.prettifyError(error) : null,
  }
}

export const { env, problem: envProblem } = parseEnv(
  z.object({
    HOST: z.string().optional(),
    APP_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    LOG_LEVEL: z
      .enum(["trace", "debug", "info", "warn", "error", "fatal"])
      .default("info"),
    ADMIN_TOKEN: z.string().min(1, "ADMIN_TOKEN is required"),
    ENCRYPTION_KEY: z.string().min(1, "ENCRYPTION_KEY is required"),
    HISTORY_RETENTION_DAYS: z.coerce.number().int().nonnegative().default(0),
  }),
)
