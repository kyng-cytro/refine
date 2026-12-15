import { createRouter } from "@/lib/create-router"
import * as handlers from "@/routes/admin/tokens/tokens.handlers"
import * as routes from "@/routes/admin/tokens/tokens.routes"

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)

export default router
