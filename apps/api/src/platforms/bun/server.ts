import app from "@/app"
import { pruneExpiredHistory } from "@/lib/retention"
import consola from "consola"

const RETENTION_INTERVAL_MS = 12 * 60 * 60 * 1000

process.on("unhandledRejection", (reason) => {
  consola.error("Unhandled Rejection:", reason)
})

process.on("uncaughtException", (err) => {
  consola.error("Uncaught Exception:", err)
})

pruneExpiredHistory()
setInterval(pruneExpiredHistory, RETENTION_INTERVAL_MS)

export default { fetch: app.fetch }
