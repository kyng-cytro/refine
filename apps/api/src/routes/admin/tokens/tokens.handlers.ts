import type { AppRouteHandler } from "@/lib/context"
import { orFail } from "@/lib/errors"
import { publicUrl } from "@/lib/public-url"
import * as dal from "@/routes/admin/tokens/tokens.dal"
import type { Create, List } from "@/routes/admin/tokens/tokens.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List> = orFail(
  "Failed to fetch tokens",
  async (c) => {
    return c.json(await dal.getAll(publicUrl(c)), HttpStatusCodes.OK)
  },
)

export const create: AppRouteHandler<Create> = orFail(
  "Failed to create token",
  async (c) => {
    const { label, deviceType } = c.req.valid("json")
    const token = await dal.create(label, deviceType, publicUrl(c))
    return c.json(token, HttpStatusCodes.CREATED)
  },
)
