import { OpenAPIHono } from "@hono/zod-openapi"
import defaultHook from "stoker/openapi/default-hook"

export const createRouter = () =>
  new OpenAPIHono({ strict: false, defaultHook })
