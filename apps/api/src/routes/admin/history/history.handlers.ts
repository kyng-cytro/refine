import type { AppRouteHandler } from "@/lib/context"
import { orFail } from "@/lib/errors"
import { pruneHistory } from "@/lib/retention"
import * as dal from "@/routes/admin/history/history.dal"
import type {
  List,
  Prune,
  Remove,
  RemoveAll,
} from "@/routes/admin/history/history.routes"
import { env } from "@/lib/env"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List> = orFail(
  "Failed to fetch history",
  async (c) => {
    const query = c.req.valid("query")
    return c.json(await dal.list(query), HttpStatusCodes.OK)
  },
)

export const remove: AppRouteHandler<Remove> = orFail(
  "Failed to delete history item",
  async (c) => {
    const { id } = c.req.valid("param")
    const deleted = await dal.remove(id)
    if (!deleted)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)

export const removeAll: AppRouteHandler<RemoveAll> = orFail(
  "Failed to delete history",
  async (c) => {
    await dal.removeAll()
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)

export const prune: AppRouteHandler<Prune> = orFail(
  "Failed to prune history",
  async (c) => {
    const { days } = c.req.valid("query")
    const pruned = await pruneHistory(days ?? env.HISTORY_RETENTION_DAYS)
    return c.json({ pruned }, HttpStatusCodes.OK)
  },
)
