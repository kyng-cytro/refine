import { envProblem, parseEnv } from "@/lib/env"
import consola from "consola"
import { z } from "zod"

const { env, problem } = parseEnv(
  z.object({
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    TURSO_AUTH_TOKEN: z.string().optional(),
  }),
)

const problems = [envProblem, problem].filter(Boolean)
if (problems.length > 0) {
  consola.error(problems.join("\n"))
  process.exit(1)
}

export { env }
