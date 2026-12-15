import * as responses from "@/lib/helpers/responses"
import { adminAuth } from "@/middlewares/auth"
import { createRoute, z } from "@hono/zod-openapi"
import {
  AdminSessionSchema,
  AdminTokenSchema,
  IdParamSchema,
} from "@refine/schemas"
import * as HttpStatusCodes from "stoker/http-status-codes"
import { helpers } from "stoker/openapi"
import { createErrorSchema } from "stoker/openapi/schemas"

const tags = ["Admin / Sessions"]

const SetExpirySchema = z.object({
  expiresAt: z.number().nullable(),
})

export const list = createRoute({
  method: "get",
  path: "/admin/sessions",
  tags,
  middleware: [adminAuth] as const,
  responses: {
    [HttpStatusCodes.OK]: helpers.jsonContent(
      z.array(AdminSessionSchema),
      "Connected devices",
    ),
    ...responses.unauthorized,
    ...responses.serverError,
  },
  summary: "List connected devices",
})

export const expiry = createRoute({
  method: "patch",
  path: "/admin/sessions/{id}",
  tags,
  middleware: [adminAuth] as const,
  request: {
    params: IdParamSchema,
    body: helpers.jsonContent(SetExpirySchema, "Set session expiry"),
  },
  responses: {
    [HttpStatusCodes.OK]: helpers.jsonContent(
      AdminSessionSchema,
      "Updated session",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: helpers.jsonContent(
      createErrorSchema(SetExpirySchema),
      "Validation error",
    ),
    ...responses.unauthorized,
    ...responses.notFound,
    ...responses.serverError,
  },
  summary: "Set or clear session expiry",
})

export const repair = createRoute({
  method: "post",
  path: "/admin/sessions/{id}/pairing-token",
  tags,
  middleware: [adminAuth] as const,
  request: {
    params: IdParamSchema,
  },
  responses: {
    [HttpStatusCodes.CREATED]: helpers.jsonContent(
      AdminTokenSchema,
      "Created token",
    ),
    ...responses.unauthorized,
    ...responses.notFound,
    ...responses.serverError,
  },
  summary: "Create a pairing token that reconnects an existing device",
})

export const remove = createRoute({
  method: "delete",
  path: "/admin/sessions/{id}",
  tags,
  middleware: [adminAuth] as const,
  request: {
    params: IdParamSchema,
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: { description: "Revoked" },
    ...responses.unauthorized,
    ...responses.notFound,
    ...responses.serverError,
  },
  summary: "Revoke a device session",
})

export type List = typeof list
export type SetExpiry = typeof expiry
export type Repair = typeof repair
export type Remove = typeof remove
