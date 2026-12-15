import { BASE_PATH } from "@/lib/constants"
import type { AppOpenAPI } from "@/lib/context"
import { publicUrl } from "@/lib/public-url"
import { SERVER_VERSION } from "@/lib/versions"
import { Scalar } from "@scalar/hono-api-reference"

export const configureOpenAPI = (app: AppOpenAPI) => {
  app.openAPIRegistry.registerComponent("securitySchemes", "BearerAuth", {
    type: "http",
    scheme: "bearer",
  })
  app.doc("/doc", (c) => ({
    openapi: "3.0.0",
    info: {
      version: SERVER_VERSION,
      title: "Refine API",
      description: "Self-hostable text refinement API",
    },
    servers: [
      {
        url: publicUrl(c),
        description: "server",
      },
    ],
  }))
  app.get(
    "/scalar",
    Scalar({
      url: `${BASE_PATH}/doc`,
      theme: "default",
      layout: "classic",
      favicon: "/favicon.png",
      defaultHttpClient: {
        targetKey: "js",
        clientKey: "fetch",
      },
    }),
  )
}
