import { uuid } from "./uuid"
import { relations } from "drizzle-orm"
import {
  type AnySQLiteColumn,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core"

export const pairingTokens = sqliteTable("pairing_tokens", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => uuid()),
  token: text("token").notNull().unique(),
  label: text("label").notNull(),
  used: integer("used", { mode: "boolean" }).notNull().default(false),
  deviceType: text("device_type", { enum: ["mobile", "desktop", "browser"] })
    .notNull()
    .default("mobile"),
  sessionId: text("session_id").references((): AnySQLiteColumn => sessions.id, {
    onDelete: "cascade",
  }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).$defaultFn(
    () => new Date(Date.now() + 30 * 60 * 1000),
  ),
})

export const sessions = sqliteTable("sessions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => uuid()),
  pairingTokenId: text("pairing_token_id")
    .notNull()
    .references(() => pairingTokens.id, { onDelete: "cascade" }),
  deviceName: text("device_name").notNull(),
  deviceType: text("device_type", { enum: ["mobile", "desktop", "browser"] })
    .notNull()
    .default("mobile"),
  sessionToken: text("session_token").notNull().unique(),
  clientVersion: text("client_version"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }),
})

export const pairingTokensRelations = relations(pairingTokens, ({ many }) => ({
  sessions: many(sessions),
}))

export const sessionsRelations = relations(sessions, ({ one }) => ({
  pairingToken: one(pairingTokens, {
    fields: [sessions.pairingTokenId],
    references: [pairingTokens.id],
  }),
}))
