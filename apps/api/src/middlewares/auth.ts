import type { CustomContext } from "@/lib/context"
import { db, orm, schema } from "@/lib/db"
import { env } from "@/lib/env"
import { clientVersion, unsupportedClient } from "@/lib/versions"
import type { Context } from "hono"
import { createMiddleware } from "hono/factory"
import * as HttpStatusCodes from "stoker/http-status-codes"
import * as HttpStatusPhrases from "stoker/http-status-phrases"

const unauthorized = (c: Context) =>
  c.json(
    { message: HttpStatusPhrases.UNAUTHORIZED },
    HttpStatusCodes.UNAUTHORIZED,
  )

const findActiveSession = async (sessionToken: string) => {
  const session = await db.query.sessions.findFirst({
    where: orm.eq(schema.sessions.sessionToken, sessionToken),
  })
  const expired = session?.expiresAt && session.expiresAt < new Date()
  return expired ? undefined : session
}

export const authenticate = createMiddleware<CustomContext>(async (c, next) => {
  const token = c.req.header("Authorization")?.replace("Bearer ", "").trim()
  if (!token) return unauthorized(c)

  const session = await findActiveSession(token)
  if (!session) return unauthorized(c)

  const version = clientVersion(c)
  const rejected = unsupportedClient(c, session.deviceType, version)
  if (rejected) return rejected

  if (version && version !== session.clientVersion) {
    await db
      .update(schema.sessions)
      .set({ clientVersion: version })
      .where(orm.eq(schema.sessions.id, session.id))
  }

  c.set("session", session)
  return next()
})

export const adminAuth = createMiddleware(async (c, next) => {
  if (c.req.header("X-Admin-Token") !== env.ADMIN_TOKEN) return unauthorized(c)
  return next()
})
