import { env } from "@/lib/env"
import { logStream } from "#platform"
import { pinoLogger } from "hono-pino"
import pino from "pino"

export const logger = () =>
  pinoLogger({
    pino: pino({ level: env.LOG_LEVEL }, logStream),
    http: {
      onResLevel: (c) => (c.res.status >= 500 ? "error" : "info"),
      onReqBindings: (c) => ({
        req: { url: c.req.path, method: c.req.method },
      }),
    },
  })
