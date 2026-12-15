import { drizzle } from "drizzle-orm/d1"
import type { Database } from "./database"
import * as schema from "./schema"

export const createDatabase = (
  binding: Parameters<typeof drizzle>[0],
): Database => drizzle(binding, { schema })
