import { useState } from "react"
import { api } from "@/lib/api"
import { deviceTypeIcon } from "@/lib/device-type"
import type { ModelProvider } from "@refine/models"
import type {
  AdminSession,
  AdminSessionProvider,
  AdminToken,
} from "@refine/schemas"
import {
  LATEST_VERSIONS,
  MIN_CLIENT_VERSIONS,
  versionStatus,
} from "@refine/versions"
import { PairingTokenDisplay } from "@/components/pairing-token-display"
import { ProviderAccordion } from "@/components/provider-accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChevronDown, Clock, Link2, Settings2, Trash2 } from "lucide-react"

function formatExpiry(expiresAt: number | null): string {
  if (!expiresAt) return "Never"
  const d = new Date(expiresAt)
  if (d < new Date()) return "Expired"
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function toDateTimeInput(timestamp: number): string {
  const offsetMs = new Date(timestamp).getTimezoneOffset() * 60_000
  return new Date(timestamp - offsetMs).toISOString().slice(0, 16)
}

function ClientVersion({ session }: { session: AdminSession }) {
  if (session.deviceType === "browser") return null
  if (!session.clientVersion) return <span> · version unknown</span>
  const status = versionStatus(session.clientVersion, {
    min: MIN_CLIENT_VERSIONS[session.deviceType],
    latest: LATEST_VERSIONS[session.deviceType],
  })
  return (
    <span className={status === "unsupported" ? "text-destructive" : ""}>
      {" "}
      · v{session.clientVersion}
      {status === "outdated" && " (update available)"}
      {status === "unsupported" && " (unsupported)"}
    </span>
  )
}

interface DeviceRowProps {
  session: AdminSession
  onRevoke: (id: string) => void
  onExpiryChange: (id: string, expiresAt: number | null) => void
}

export function DeviceRow({
  session,
  onRevoke,
  onExpiryChange,
}: DeviceRowProps) {
  const DeviceIcon = deviceTypeIcon(session.deviceType)
  const [expanded, setExpanded] = useState(false)
  const [tree, setTree] = useState<AdminSessionProvider[]>([])
  const [loaded, setLoaded] = useState(false)
  const [expiryInput, setExpiryInput] = useState(
    session.expiresAt ? toDateTimeInput(session.expiresAt) : "",
  )
  const [savingExpiry, setSavingExpiry] = useState(false)

  const [repairToken, setRepairToken] = useState<AdminToken | null>(null)
  const [repairError, setRepairError] = useState("")

  const isExpired = session.expiresAt !== null && session.expiresAt < Date.now()

  const refetch = async () => setTree(await api.sessions.listModels(session.id))

  const loadPrefs = async () => {
    if (loaded) return
    await refetch()
    setLoaded(true)
  }

  const patchModels = (ids: string[], enabled: boolean) =>
    setTree((prev) =>
      prev.map((p) => ({
        ...p,
        models: p.models.map((m) =>
          ids.includes(m.id)
            ? {
                ...m,
                sessionOverride: enabled,
                effectiveEnabled: p.usable && enabled,
              }
            : m,
        ),
      })),
    )

  const toggle = async (modelId: string, enabled: boolean) => {
    patchModels([modelId], enabled)
    try {
      await api.sessions.toggleModel(session.id, modelId, enabled)
    } catch {
      await refetch()
    }
  }

  const toggleProvider = async (providerId: string, enabled: boolean) => {
    const provider = tree.find((p) => p.provider === providerId)
    if (!provider?.usable) return
    const ids = provider.models.map((m) => m.id)
    patchModels(ids, enabled)
    try {
      await Promise.all(
        ids.map((id) => api.sessions.toggleModel(session.id, id, enabled)),
      )
    } catch {
      await refetch()
    }
  }

  const saveExpiry = async () => {
    setSavingExpiry(true)
    try {
      const ts = expiryInput ? new Date(expiryInput).getTime() : null
      const updated = await api.sessions.expiry(session.id, ts)
      onExpiryChange(session.id, updated.expiresAt)
    } finally {
      setSavingExpiry(false)
    }
  }

  const clearExpiry = async () => {
    const previous = expiryInput
    setExpiryInput("")
    try {
      await api.sessions.expiry(session.id, null)
      onExpiryChange(session.id, null)
    } catch {
      setExpiryInput(previous)
    }
  }

  const toggleRepair = async () => {
    setRepairError("")
    if (repairToken) {
      setRepairToken(null)
      return
    }
    try {
      setRepairToken(await api.sessions.repair(session.id))
    } catch (err) {
      setRepairError(err instanceof Error ? err.message : "Failed to re-pair.")
    }
  }

  return (
    <div
      className={`rounded-lg border overflow-hidden ${isExpired ? "opacity-60" : ""}`}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
            <DeviceIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">{session.deviceName}</p>
            <p className="text-xs text-muted-foreground">
              via {session.pairingTokenLabel} ·{" "}
              {new Date(session.createdAt).toLocaleDateString()}
              <ClientVersion session={session} />
              {session.expiresAt !== null && (
                <span className={isExpired ? " text-destructive" : ""}>
                  {" "}
                  · expires {formatExpiry(session.expiresAt)}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            title={
              isExpired ? "Clear the session expiry first" : "Re-pair device"
            }
            className="text-muted-foreground hover:text-foreground"
            disabled={isExpired}
            onClick={toggleRepair}
          >
            <Link2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => {
              setExpanded((v) => !v)
              loadPrefs()
            }}
          >
            <Settings2 className="h-4 w-4" />
            <ChevronDown
              className={`h-3 w-3 ml-0.5 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onRevoke(session.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {repairError && (
        <p className="border-t px-4 py-3 text-destructive text-sm">
          {repairError}
        </p>
      )}

      {repairToken && (
        <div className="border-t px-4 py-3 bg-muted/30 space-y-3">
          <p className="text-xs text-muted-foreground">
            Use this to reconnect {session.deviceName}. It keeps its history,
            tones and overrides, and the old connection stops working.
          </p>
          <PairingTokenDisplay token={repairToken} />
        </div>
      )}

      {expanded && (
        <div className="border-t px-4 py-3 bg-muted/30 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
              Session expiry
            </p>
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <Input
                type="datetime-local"
                value={expiryInput}
                onChange={(e) => setExpiryInput(e.target.value)}
                className="h-8 text-sm"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={saveExpiry}
                disabled={savingExpiry}
              >
                {savingExpiry ? "Saving…" : "Set"}
              </Button>
              {expiryInput && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground"
                  onClick={clearExpiry}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
              Provider &amp; model overrides
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Override global provider and model availability for this device
              only. Providers without an API key or disabled globally can't be
              enabled here.
            </p>
            {!loaded ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : (
              <ProviderAccordion
                variant="devices"
                entries={tree.map((p) => ({
                  provider: p.provider as ModelProvider,
                  enabled:
                    p.usable && p.models.every((m) => m.effectiveEnabled),
                  hasKey: p.usable,
                  onToggleEnabled: (enabled) =>
                    toggleProvider(p.provider, enabled),
                }))}
                models={Object.fromEntries(
                  tree.flatMap((p) =>
                    p.models.map((m) => [m.id, m.effectiveEnabled]),
                  ),
                )}
                onToggleModel={(_provider, modelId, enabled) =>
                  toggle(modelId, enabled)
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
