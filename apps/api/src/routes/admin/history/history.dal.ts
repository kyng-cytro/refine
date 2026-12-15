import { db, orm, paginate, schema } from "@/lib/db"
import { mapHistoryItem, newestFirst } from "@/lib/history"
import type { HistoryQuery } from "@refine/schemas"

export const list = async (query: HistoryQuery) => {
  const rows = await db.query.history.findMany({
    ...newestFirst(query, orm.eq(schema.history.isPrivate, false)),
    with: { session: true },
  })
  return paginate.format(rows, query.limit, (row) => ({
    ...mapHistoryItem(row),
    deviceName: row.session?.deviceName ?? null,
    sessionId: row.sessionId,
  }))
}

export const remove = async (id: string) => {
  const deleted = await db
    .delete(schema.history)
    .where(orm.eq(schema.history.id, id))
    .returning({ id: schema.history.id })
  return deleted.length > 0
}

export const removeAll = async () => {
  await db.delete(schema.history)
}
