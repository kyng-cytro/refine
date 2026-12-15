import { configureOpenAPI } from "@/lib/configure-openapi"
import { BASE_PATH } from "@/lib/constants"
import { createRouter } from "@/lib/create-router"
import { env } from "@/lib/env"
import { onError } from "@/lib/errors"
import { SERVER_VERSION } from "@/lib/versions"
import { logger } from "@/middlewares/pino"
import routes from "@/routes"
import pages from "@/routes/pages"
import { SERVER_HEADER } from "@refine/versions"
import { cors } from "hono/cors"
import { requestId } from "hono/request-id"
import { secureHeaders } from "hono/secure-headers"
import { notFound } from "stoker/middlewares"

const api = createRouter().basePath(BASE_PATH)
configureOpenAPI(api)
api.route("/", routes)

const app = createRouter()

app.route("/", pages)

app.use(requestId())
app.use(logger())
app.use(secureHeaders())
app.use(async (c, next) => {
  await next()
  c.res.headers.set(SERVER_HEADER, SERVER_VERSION)
})
app.use(cors({ origin: env.APP_ENV === "production" ? [] : "*" }))

app.route("/", api)

app.onError(onError)
app.notFound(notFound)

export default app
