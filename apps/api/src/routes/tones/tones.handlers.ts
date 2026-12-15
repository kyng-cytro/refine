import type { AppRouteHandler, AuthenticatedContext } from "@/lib/context"
import { orFail } from "@/lib/errors"
import {
  createTone,
  GLOBAL,
  listTones,
  removeTone,
  updateTone,
} from "@/lib/tones"
import type { Create, List, Remove, Update } from "@/routes/tones/tones.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List, AuthenticatedContext> = orFail(
  "Failed to fetch tones",
  async (c) => {
    const [globalTones, userTones] = await Promise.all([
      listTones(GLOBAL),
      listTones(c.var.session.id),
    ])
    return c.json([...globalTones, ...userTones], HttpStatusCodes.OK)
  },
)

export const create: AppRouteHandler<Create, AuthenticatedContext> = orFail(
  "Failed to create tone",
  async (c) => {
    const tone = await createTone(c.var.session.id, c.req.valid("json"))
    return c.json(tone, HttpStatusCodes.CREATED)
  },
)

export const update: AppRouteHandler<Update, AuthenticatedContext> = orFail(
  "Failed to update tone",
  async (c) => {
    const { id } = c.req.valid("param")
    const tone = await updateTone(c.var.session.id, id, c.req.valid("json"))
    if (!tone)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.json(tone, HttpStatusCodes.OK)
  },
)

export const remove: AppRouteHandler<Remove, AuthenticatedContext> = orFail(
  "Failed to delete tone",
  async (c) => {
    const { id } = c.req.valid("param")
    const deleted = await removeTone(c.var.session.id, id)
    if (!deleted)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)
