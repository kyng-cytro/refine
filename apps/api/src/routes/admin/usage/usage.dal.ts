import { DAY_MS } from "@/lib/constants"
import { db, orm, schema } from "@/lib/db"

const { sessions, usage } = schema
const { sql } = orm

const refines = orm.count()
const tokens = sql<number>`coalesce(sum(json_extract(${usage.tokens}, '$.total')), 0)`
const inputTokens = sql<number>`coalesce(sum(json_extract(${usage.tokens}, '$.input')), 0)`
const outputTokens = sql<number>`coalesce(sum(json_extract(${usage.tokens}, '$.output')), 0)`
const cost = sql<number | null>`sum(json_extract(${usage.cost}, '$.total'))`

const day = sql<string>`strftime('%Y-%m-%d', ${usage.createdAt} / 1000, 'unixepoch')`
const modelId = sql<string>`json_extract(${usage.model}, '$.id')`
const toneSlug = sql<string>`json_extract(${usage.tone}, '$.slug')`
const deviceName = sql<string>`coalesce(${sessions.deviceName}, 'Unknown')`

export const getUsage = async (days: number) => {
  const since =
    days > 0
      ? orm.gte(usage.createdAt, new Date(Date.now() - days * DAY_MS))
      : undefined

  const [totals, byDay, byModel, byTone, byDevice] = await Promise.all([
    db.select({ refines, tokens }).from(usage).where(since),
    db
      .select({ day, refines, tokens })
      .from(usage)
      .where(since)
      .groupBy(day)
      .orderBy(day),
    db
      .select({
        key: modelId,
        refines,
        inputTokens,
        outputTokens,
        tokens,
        cost,
      })
      .from(usage)
      .where(since)
      .groupBy(modelId)
      .orderBy(orm.desc(refines)),
    db
      .select({ key: toneSlug, refines, tokens })
      .from(usage)
      .where(since)
      .groupBy(toneSlug)
      .orderBy(orm.desc(refines)),
    db
      .select({ key: deviceName, refines })
      .from(usage)
      .leftJoin(sessions, orm.eq(usage.sessionId, sessions.id))
      .where(since)
      .groupBy(sessions.deviceName)
      .orderBy(orm.desc(refines)),
  ])

  return { totals: totals[0]!, byDay, byModel, byTone, byDevice }
}
