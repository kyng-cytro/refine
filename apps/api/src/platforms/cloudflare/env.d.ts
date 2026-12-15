declare module "cloudflare:workers" {
  import type { D1Database, Fetcher } from "@cloudflare/workers-types"

  export const env: { DB: D1Database; ASSETS: Fetcher }
}
