import consola from "consola"
import type { ErrorHandler } from "hono"
import { HTTPException } from "hono/http-exception"
import * as HttpStatusCodes from "stoker/http-status-codes"

type Handler = (...args: any[]) => unknown

export const orFail = <H extends Handler>(message: string, handler: H): H =>
  (async (...args) => {
    try {
      return await handler(...args)
    } catch (cause) {
      if (cause instanceof HTTPException) throw cause
      throw new HTTPException(HttpStatusCodes.INTERNAL_SERVER_ERROR, {
        message,
        cause,
      })
    }
  }) as H

export const onError: ErrorHandler = (error, c) => {
  const status =
    error instanceof HTTPException
      ? error.status
      : HttpStatusCodes.INTERNAL_SERVER_ERROR
  if (status >= HttpStatusCodes.INTERNAL_SERVER_ERROR) {
    const logger = c.get("logger") ?? consola
    logger.error(`[${c.req.method} ${c.req.path}] ${error.cause ?? error}`)
  }
  return c.json({ message: error.message }, status)
}
