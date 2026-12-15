import { env } from "@/lib/env"
import type { Context } from "hono"

export const publicUrl = (c: Context): string =>
  env.HOST || new URL(c.req.url).origin
