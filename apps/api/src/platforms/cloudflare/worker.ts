import app from "@/app"
import { envProblem } from "@/lib/env"
import { pruneExpiredHistory } from "@/lib/retention"

const reportProblem = () =>
  new Response(`Refine is misconfigured:\n${envProblem}`, { status: 500 })

export default {
  fetch: envProblem ? reportProblem : app.fetch,
  scheduled: pruneExpiredHistory,
}
