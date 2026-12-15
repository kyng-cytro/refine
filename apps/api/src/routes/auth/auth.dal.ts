import { db, orm, schema, uuid } from "@/lib/db"
import type { DeviceType } from "@refine/schemas"

export const findUnusedToken = async (token: string) => {
  return db.query.pairingTokens.findFirst({
    where: orm.and(
      orm.eq(schema.pairingTokens.token, token),
      orm.eq(schema.pairingTokens.used, false),
      orm.or(
        orm.isNull(schema.pairingTokens.expiresAt),
        orm.gt(schema.pairingTokens.expiresAt, new Date()),
      ),
    ),
  })
}

export const createSession = async (
  pairingTokenId: string,
  deviceName: string,
  deviceType: DeviceType,
  clientVersion: string | null,
) => {
  const sessionToken = `${uuid()}-${uuid()}`

  await db
    .update(schema.pairingTokens)
    .set({ used: true })
    .where(orm.eq(schema.pairingTokens.id, pairingTokenId))

  const [session] = await db
    .insert(schema.sessions)
    .values({
      pairingTokenId,
      deviceName,
      deviceType,
      sessionToken,
      clientVersion,
    })
    .returning()

  return session!
}
