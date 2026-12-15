import type { AppRouteHandler, AuthenticatedContext } from "@/lib/context"
import { orFail } from "@/lib/errors"
import { clientVersion, unsupportedClient } from "@/lib/versions"
import * as dal from "@/routes/auth/auth.dal"
import type { Me, Pair } from "@/routes/auth/auth.routes"
import * as HttpStatusCodes from "stoker/http-status-codes"

export const pair: AppRouteHandler<Pair> = orFail(
  "Failed to pair device",
  async (c) => {
    const { pairingToken, deviceName } = c.req.valid("json")
    const token = await dal.findUnusedToken(pairingToken)
    if (!token) {
      return c.json(
        { message: "Invalid or already used pairing token" },
        HttpStatusCodes.UNAUTHORIZED,
      )
    }
    const version = clientVersion(c)
    const rejected = unsupportedClient(c, token.deviceType, version)
    if (rejected) return rejected
    const session = await dal.createSession(
      token.id,
      deviceName,
      token.deviceType,
      version,
    )
    return c.json({ sessionToken: session.sessionToken }, HttpStatusCodes.OK)
  },
)

export const me: AppRouteHandler<Me, AuthenticatedContext> = (c) => {
  const { session } = c.var
  return c.json(
    {
      id: session.id,
      deviceName: session.deviceName,
      deviceType: session.deviceType,
      createdAt: session.createdAt.getTime(),
    },
    HttpStatusCodes.OK,
  )
}
