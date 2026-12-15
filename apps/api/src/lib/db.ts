import { db } from "#platform"
import { orm, paginate, schema, uuid } from "@refine/db"

export { db, orm, paginate, schema, uuid }

// Drizzle wraps driver errors, so the constraint message lives on `cause`.
export const isUniqueViolation = (error: unknown): boolean => {
  const err = error as { message?: string; cause?: { message?: string } }
  return [err?.message, err?.cause?.message].some((m) => m?.includes("UNIQUE"))
}
