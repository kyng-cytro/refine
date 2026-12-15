import { resolveProviders } from "@/lib/availability"
import type { AppRouteHandler } from "@/lib/context"
import { orFail } from "@/lib/errors"
import { publicUrl } from "@/lib/public-url"
import { getModel } from "@refine/models"
import * as dal from "@/routes/admin/providers/providers.dal"
import type {
  ListProviders,
  ListSessionModels,
  SetupStatus,
  ToggleModel,
  ToggleSessionModel,
  Upsert,
} from "@/routes/admin/providers/providers.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const setupStatus: AppRouteHandler<SetupStatus> = orFail(
  "Failed to check setup status",
  async (c) => {
    return c.json(
      { configured: await dal.isConfigured(), url: publicUrl(c) },
      HttpStatusCodes.OK,
    )
  },
)

export const listProviders: AppRouteHandler<ListProviders> = orFail(
  "Failed to fetch providers",
  async (c) => {
    const resolved = await resolveProviders()
    return c.json(
      resolved.map((p) => ({
        provider: p.provider,
        enabled: p.enabled,
        hasKey: p.configured,
        models: p.models.map((m) => ({
          id: m.id,
          label: m.label,
          enabled: m.globalEnabled,
        })),
      })),
      HttpStatusCodes.OK,
    )
  },
)

export const upsert: AppRouteHandler<Upsert> = orFail(
  "Failed to update provider",
  async (c) => {
    const { provider } = c.req.valid("param")
    const { apiKey, enabled } = c.req.valid("json")
    const row = await dal.upsert(provider, apiKey, enabled)
    return c.json(
      { provider: provider, enabled: row.enabled },
      HttpStatusCodes.OK,
    )
  },
)

export const toggleModel: AppRouteHandler<ToggleModel> = orFail(
  "Failed to toggle model",
  async (c) => {
    const { provider, modelId } = c.req.valid("param")
    const { enabled } = c.req.valid("json")
    const config = getModel(modelId)
    if (!config || config.provider !== provider) {
      return c.json(
        { message: "Model not found for this provider" },
        HttpStatusCodes.BAD_REQUEST,
      )
    }
    const pref = await dal.setGlobalModel(modelId, enabled)
    return c.json({ enabled: pref.enabled }, HttpStatusCodes.OK)
  },
)

export const toggleSessionModel: AppRouteHandler<ToggleSessionModel> = orFail(
  "Failed to toggle model for session",
  async (c) => {
    const { sessionId, modelId } = c.req.valid("param")
    const { enabled } = c.req.valid("json")
    if (!getModel(modelId)) {
      return c.json({ message: "Unknown model" }, HttpStatusCodes.BAD_REQUEST)
    }
    if (enabled === null) {
      await dal.clearSessionModel(modelId, sessionId)
      return c.json({ enabled: null }, HttpStatusCodes.OK)
    }
    const pref = await dal.setSessionModel(modelId, sessionId, enabled)
    return c.json({ enabled: pref.enabled }, HttpStatusCodes.OK)
  },
)

export const listSessionModels: AppRouteHandler<ListSessionModels> = orFail(
  "Failed to fetch session model prefs",
  async (c) => {
    const { sessionId } = c.req.valid("param")
    const resolved = await resolveProviders(sessionId)
    return c.json(
      resolved.map((p) => ({
        provider: p.provider,
        label: p.label,
        configured: p.configured,
        enabled: p.enabled,
        usable: p.usable,
        models: p.models.map((m) => ({
          id: m.id,
          label: m.label,
          free: m.free,
          globalEnabled: m.globalEnabled,
          sessionOverride: m.sessionOverride,
          effectiveEnabled: m.effectiveEnabled,
        })),
      })),
      HttpStatusCodes.OK,
    )
  },
)
