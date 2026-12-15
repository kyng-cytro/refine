import { orm, paginate, schema } from "@/lib/db"
import type { HistoryQuery } from "@refine/schemas"

export const newestFirst = (query: HistoryQuery, where: orm.SQL) =>
  paginate.options(query, {
    where,
    orderBy: [orm.desc(schema.history.createdAt), orm.desc(schema.history.id)],
    cursorColumn: schema.history.id,
  })

export const mapHistoryItem = (row: typeof schema.history.$inferSelect) => ({
  id: row.id,
  source: row.source,
  refined: row.refined,
  modelId: row.modelId,
  toneSlug: row.toneSlug,
  createdAt: row.createdAt.getTime(),
})
