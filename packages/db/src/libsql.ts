import { createClient } from "@libsql/client"
import { drizzle } from "drizzle-orm/libsql"
import type { Database } from "./database"
import * as schema from "./schema"

export const createDatabase = (url: string, authToken?: string): Database =>
  drizzle({ client: createClient({ url, authToken }), schema })
