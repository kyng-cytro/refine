import { env } from "@/platforms/bun/env"
import { createDatabase } from "@refine/db/libsql"
import { serveStatic } from "hono/bun"
import pretty from "pino-pretty"

export const db = createDatabase(env.DATABASE_URL, env.TURSO_AUTH_TOKEN)

export const logStream = pretty()

export const serveAsset = (path?: string) =>
  serveStatic(path ? { path: `./public${path}` } : { root: "./public" })
