import type * as bun from "@/platforms/bun"
import { createDatabase } from "@refine/db/d1"
import { env } from "cloudflare:workers"
import { createMiddleware } from "hono/factory"

export const db: typeof bun.db = createDatabase(env.DB)

export const logStream = undefined

export const serveAsset: typeof bun.serveAsset = (path) =>
  createMiddleware(async (c, next) => {
    const url = new URL(path ?? c.req.path, c.req.url)
    const asset = await env.ASSETS.fetch(url)
    if (!asset.ok) return next()
    return new Response(asset.body, asset)
  })
