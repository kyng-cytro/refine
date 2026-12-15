import { db, orm, schema, uuid } from "@/lib/db"

type PairingToken = typeof schema.pairingTokens.$inferSelect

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

export const startSession = async (
  pairingToken: PairingToken,
  device: { deviceName: string; clientVersion: string | null },
) => {
  const sessionToken = `${uuid()}-${uuid()}`

  await db
    .update(schema.pairingTokens)
    .set({ used: true })
    .where(orm.eq(schema.pairingTokens.id, pairingToken.id))

  if (pairingToken.sessionId) {
    await db
      .update(schema.sessions)
      .set({ ...device, sessionToken })
      .where(orm.eq(schema.sessions.id, pairingToken.sessionId))
  } else {
    await db.insert(schema.sessions).values({
      ...device,
      sessionToken,
      pairingTokenId: pairingToken.id,
      deviceType: pairingToken.deviceType,
    })
  }

  return sessionToken
}
