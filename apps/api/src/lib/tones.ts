import { db, isUniqueViolation, orm, schema } from "@/lib/db"
import type { CreateTone, UpdateTone } from "@refine/schemas"
import { HTTPException } from "hono/http-exception"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const GLOBAL = null

type Scope = string | typeof GLOBAL

const inScope = (scope: Scope) =>
  scope === GLOBAL
    ? orm.eq(schema.tones.isGlobal, true)
    : orm.eq(schema.tones.sessionId, scope)

const toneInScope = (scope: Scope, id: string) =>
  orm.and(orm.eq(schema.tones.id, id), inScope(scope))

const mapTone = (row: typeof schema.tones.$inferSelect) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  instructions: row.instructions,
  isGlobal: row.isGlobal,
  sessionId: row.sessionId,
})

const rejectDuplicateSlug = (scope: Scope) => (error: unknown) => {
  if (!isUniqueViolation(error)) throw error
  const kind = scope === GLOBAL ? "global tone" : "tone"
  throw new HTTPException(HttpStatusCodes.CONFLICT, {
    message: `A ${kind} with that slug already exists`,
  })
}

export const findTone = (scope: Scope, slug: string) =>
  db.query.tones.findFirst({
    where: orm.and(orm.eq(schema.tones.slug, slug), inScope(scope)),
  })

export const listTones = async (scope: Scope) => {
  const rows = await db.query.tones.findMany({ where: inScope(scope) })
  return rows.map(mapTone)
}

export const createTone = async (scope: Scope, data: CreateTone) => {
  const [row] = await db
    .insert(schema.tones)
    .values({ ...data, sessionId: scope, isGlobal: scope === GLOBAL })
    .returning()
    .catch(rejectDuplicateSlug(scope))
  return mapTone(row!)
}

export const updateTone = async (
  scope: Scope,
  id: string,
  data: UpdateTone,
) => {
  const [row] = await db
    .update(schema.tones)
    .set({ ...data, updatedAt: new Date() })
    .where(toneInScope(scope, id))
    .returning()
    .catch(rejectDuplicateSlug(scope))
  return row ? mapTone(row) : null
}

export const removeTone = async (scope: Scope, id: string) => {
  const deleted = await db
    .delete(schema.tones)
    .where(toneInScope(scope, id))
    .returning({ id: schema.tones.id })
  return deleted.length > 0
}
