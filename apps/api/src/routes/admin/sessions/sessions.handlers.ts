import type { AppRouteHandler } from "@/lib/context"
import { orFail } from "@/lib/errors"
import * as dal from "@/routes/admin/sessions/sessions.dal"
import type {
  List,
  Remove,
  SetExpiry,
} from "@/routes/admin/sessions/sessions.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List> = orFail(
  "Failed to fetch sessions",
  async (c) => {
    return c.json(await dal.getAll(), HttpStatusCodes.OK)
  },
)

export const expiry: AppRouteHandler<SetExpiry> = orFail(
  "Failed to update session expiry",
  async (c) => {
    const { id } = c.req.valid("param")
    const { expiresAt } = c.req.valid("json")
    const session = await dal.setExpiry(
      id,
      expiresAt === null ? null : new Date(expiresAt),
    )
    if (!session)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.json(session, HttpStatusCodes.OK)
  },
)

export const remove: AppRouteHandler<Remove> = orFail(
  "Failed to revoke session",
  async (c) => {
    const { id } = c.req.valid("param")
    const deleted = await dal.remove(id)
    if (!deleted)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)
