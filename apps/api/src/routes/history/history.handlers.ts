import type { AppRouteHandler, AuthenticatedContext } from "@/lib/context"
import { orFail } from "@/lib/errors"
import * as dal from "@/routes/history/history.dal"
import type { Clear, List, Remove } from "@/routes/history/history.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List, AuthenticatedContext> = orFail(
  "Failed to fetch history",
  async (c) => {
    const query = c.req.valid("query")
    const result = await dal.list(c.var.session.id, query)
    return c.json(result, HttpStatusCodes.OK)
  },
)

export const remove: AppRouteHandler<Remove, AuthenticatedContext> = orFail(
  "Failed to delete history item",
  async (c) => {
    const { id } = c.req.valid("param")
    const deleted = await dal.remove(c.var.session.id, id)
    if (!deleted) {
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    }
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)

export const clear: AppRouteHandler<Clear, AuthenticatedContext> = orFail(
  "Failed to clear history",
  async (c) => {
    await dal.clear(c.var.session.id)
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)
