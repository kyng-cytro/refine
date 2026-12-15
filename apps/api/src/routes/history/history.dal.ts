import { db, orm, paginate, schema } from "@/lib/db"
import { mapHistoryItem, newestFirst } from "@/lib/history"
import type { HistoryQuery } from "@refine/schemas"

const ownedBy = (sessionId: string) =>
  orm.eq(schema.history.sessionId, sessionId)

export const list = async (sessionId: string, query: HistoryQuery) => {
  const rows = await db.query.history.findMany(
    newestFirst(query, ownedBy(sessionId)),
  )
  return paginate.format(rows, query.limit, mapHistoryItem)
}

export const remove = async (sessionId: string, id: string) => {
  const deleted = await db
    .delete(schema.history)
    .where(orm.and(orm.eq(schema.history.id, id), ownedBy(sessionId)))
    .returning({ id: schema.history.id })
  return deleted.length > 0
}

export const clear = async (sessionId: string) => {
  await db.delete(schema.history).where(ownedBy(sessionId))
}
