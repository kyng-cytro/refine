import { DAY_MS } from "@/lib/constants"
import { db, orm, schema } from "@/lib/db"
import { env } from "@/lib/env"
import consola from "consola"

export const pruneHistory = async (days: number): Promise<number> => {
  if (days <= 0) return 0
  const cutoff = new Date(Date.now() - days * DAY_MS)
  const deleted = await db
    .delete(schema.history)
    .where(orm.lt(schema.history.createdAt, cutoff))
    .returning({ id: schema.history.id })
  return deleted.length
}

export const pruneExpiredHistory = async (): Promise<void> => {
  try {
    const pruned = await pruneHistory(env.HISTORY_RETENTION_DAYS)
    if (pruned > 0) consola.info(`[RETENTION] pruned ${pruned} history rows`)
  } catch (error) {
    consola.error(`[RETENTION] ${error}`)
  }
}
