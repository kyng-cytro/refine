import { createRouter } from "@/lib/create-router"
import * as handlers from "@/routes/history/history.handlers"
import * as routes from "@/routes/history/history.routes"

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.remove, handlers.remove)
  .openapi(routes.clear, handlers.clear)

export default router
