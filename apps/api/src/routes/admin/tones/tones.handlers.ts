import type { AppRouteHandler } from "@/lib/context"
import { orFail } from "@/lib/errors"
import {
  createTone,
  GLOBAL,
  listTones,
  removeTone,
  updateTone,
} from "@/lib/tones"
import type {
  Create,
  List,
  Remove,
  Update,
} from "@/routes/admin/tones/tones.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List> = orFail(
  "Failed to fetch global tones",
  async (c) => {
    const tones = await listTones(GLOBAL)
    tones.sort((a, b) => a.name.localeCompare(b.name))
    return c.json(tones, HttpStatusCodes.OK)
  },
)

export const create: AppRouteHandler<Create> = orFail(
  "Failed to create global tone",
  async (c) => {
    const tone = await createTone(GLOBAL, c.req.valid("json"))
    return c.json(tone, HttpStatusCodes.CREATED)
  },
)

export const update: AppRouteHandler<Update> = orFail(
  "Failed to update global tone",
  async (c) => {
    const { id } = c.req.valid("param")
    const tone = await updateTone(GLOBAL, id, c.req.valid("json"))
    if (!tone)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.json(tone, HttpStatusCodes.OK)
  },
)

export const remove: AppRouteHandler<Remove> = orFail(
  "Failed to delete global tone",
  async (c) => {
    const deleted = await removeTone(GLOBAL, c.req.valid("param").id)
    if (!deleted)
      return c.json({ message: "Not found" }, HttpStatusCodes.NOT_FOUND)
    return c.body(null, HttpStatusCodes.NO_CONTENT)
  },
)
