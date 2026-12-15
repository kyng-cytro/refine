import { db, orm, schema, uuid } from "@/lib/db"
import type { DeviceType } from "@refine/schemas"

const map = (row: typeof schema.pairingTokens.$inferSelect, host: string) => ({
  id: row.id,
  token: row.token,
  label: row.label,
  used: row.used,
  deviceType: row.deviceType,
  createdAt: row.createdAt.getTime(),
  link: `${host}/pair?token=${row.token}&name=${encodeURIComponent(
    row.label,
  )}&type=${row.deviceType}`,
})

export const getAll = async (host: string) => {
  const rows = await db.query.pairingTokens.findMany({
    orderBy: (t) => [orm.desc(t.createdAt)],
  })
  return rows.map((row) => map(row, host))
}

export const create = async (
  data: { label: string; deviceType: DeviceType; sessionId?: string },
  host: string,
) => {
  const [row] = await db
    .insert(schema.pairingTokens)
    .values({ ...data, token: uuid() })
    .returning()
  return map(row!, host)
}
