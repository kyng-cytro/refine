import { decrypt } from "@/lib/crypto"
import { db, orm, schema } from "@/lib/db"
import { findTone, GLOBAL } from "@/lib/tones"
import type { ModelProvider } from "@refine/schemas"

export const getProvider = async (provider: ModelProvider) => {
  const row = await db.query.providers.findFirst({
    where: orm.and(
      orm.eq(schema.providers.slug, provider),
      orm.eq(schema.providers.enabled, true),
    ),
  })
  if (!row) return undefined
  return { ...row, apiKey: await decrypt(row.apiKey) }
}

export const resolveTone = async (sessionId: string, slug: string) =>
  (await findTone(sessionId, slug)) ?? (await findTone(GLOBAL, slug))

export const saveHistory = async (data: typeof schema.history.$inferInsert) => {
  const [row] = await db.insert(schema.history).values(data).returning()
  return row!
}

export const saveUsage = async (data: typeof schema.usage.$inferInsert) => {
  await db.insert(schema.usage).values(data)
}
