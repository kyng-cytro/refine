import type { AppRouteHandler } from "@/lib/context"
import { orFail } from "@/lib/errors"
import * as dal from "@/routes/admin/usage/usage.dal"
import type { GetUsage } from "@/routes/admin/usage/usage.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const get: AppRouteHandler<GetUsage> = orFail(
  "Failed to fetch usage",
  async (c) => {
    const { days } = c.req.valid("query")
    const usage = await dal.getUsage(days)
    const estimatedCost = usage.byModel.reduce(
      (acc, m) => acc + (m.cost ?? 0),
      0,
    )
    return c.json({ ...usage, estimatedCost }, HttpStatusCodes.OK)
  },
)
