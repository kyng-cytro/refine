import { createRouter } from "@/lib/create-router"
import * as handlers from "@/routes/admin/sessions/sessions.handlers"
import * as routes from "@/routes/admin/sessions/sessions.routes"

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.expiry, handlers.expiry)
  .openapi(routes.repair, handlers.repair)
  .openapi(routes.remove, handlers.remove)

export default router
