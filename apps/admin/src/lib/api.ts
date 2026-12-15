import { getPendingToken, getToken } from "@/lib/storage"
import type {
  AdminHistoryItem,
  AdminProviderState,
  AdminSession,
  AdminSessionProvider,
  AdminToken,
  DeviceType,
  Paginated,
  SetupStatus,
  Tone,
  UsageOverview,
} from "@refine/schemas"

const BASE = "/v1"

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": getPendingToken() || getToken(),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? `HTTP ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  setup: {
    status: () => request<SetupStatus>("GET", "/admin/setup"),
  },
  tokens: {
    list: () => request<AdminToken[]>("GET", "/admin/tokens"),
    create: (label: string, deviceType: DeviceType) =>
      request<AdminToken>("POST", "/admin/tokens", { label, deviceType }),
  },
  providers: {
    list: () => request<AdminProviderState[]>("GET", "/admin/providers"),
    upsert: (provider: string, apiKey: string | undefined, enabled: boolean) =>
      request<void>("PUT", `/admin/providers/${provider}`, { apiKey, enabled }),
    toggleModel: (provider: string, modelId: string, enabled: boolean) =>
      request<void>(
        "PATCH",
        `/admin/providers/${provider}/models/${encodeURIComponent(modelId)}`,
        { enabled },
      ),
  },
  sessions: {
    list: () => request<AdminSession[]>("GET", "/admin/sessions"),
    expiry: (id: string, expiresAt: number | null) =>
      request<AdminSession>("PATCH", `/admin/sessions/${id}`, { expiresAt }),
    repair: (id: string) =>
      request<AdminToken>("POST", `/admin/sessions/${id}/pairing-token`),
    remove: (id: string) => request<void>("DELETE", `/admin/sessions/${id}`),
    listModels: (sessionId: string) =>
      request<AdminSessionProvider[]>(
        "GET",
        `/admin/sessions/${sessionId}/models`,
      ),
    toggleModel: (
      sessionId: string,
      modelId: string,
      enabled: boolean | null,
    ) =>
      request<void>(
        "PATCH",
        `/admin/sessions/${sessionId}/models/${encodeURIComponent(modelId)}`,
        { enabled },
      ),
  },
  tones: {
    list: () => request<Tone[]>("GET", "/admin/tones"),
    create: (data: { name: string; slug: string; instructions: string }) =>
      request<Tone>("POST", "/admin/tones", data),
    update: (
      id: string,
      data: Partial<{ name: string; slug: string; instructions: string }>,
    ) => request<Tone>("PUT", `/admin/tones/${id}`, data),
    remove: (id: string) => request<void>("DELETE", `/admin/tones/${id}`),
  },
  history: {
    list: (cursor?: string) =>
      request<Paginated<AdminHistoryItem>>(
        "GET",
        `/admin/history?${new URLSearchParams({ limit: "20", ...(cursor && { cursor }) })}`,
      ),
    remove: (id: string) => request<void>("DELETE", `/admin/history/${id}`),
    removeAll: () => request<void>("DELETE", "/admin/history"),
  },
  usage: {
    get: (days = 30) =>
      request<UsageOverview>("GET", `/admin/usage?days=${days}`),
  },
}
