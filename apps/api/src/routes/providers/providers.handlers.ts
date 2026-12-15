import { resolveProviders } from "@/lib/availability"
import type { AppRouteHandler, AuthenticatedContext } from "@/lib/context"
import { orFail } from "@/lib/errors"
import type { List } from "@/routes/providers/providers.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const list: AppRouteHandler<List, AuthenticatedContext> = orFail(
  "Failed to fetch providers",
  async (c) => {
    const resolved = await resolveProviders(c.var.session.id)
    const providers = resolved
      .filter((p) => p.usable)
      .map((p) => ({
        provider: p.provider,
        enabled: p.enabled,
        icon: p.icon,
        docs: p.docs,
        models: p.models
          .filter((m) => m.effectiveEnabled)
          .map((m) => ({
            id: m.id,
            label: m.label,
            provider: m.provider,
            enabledByUser: true,
            free: m.free,
            icon: m.icon,
          })),
      }))
      .filter((p) => p.models.length > 0)
    return c.json({ providers }, HttpStatusCodes.OK)
  },
)
