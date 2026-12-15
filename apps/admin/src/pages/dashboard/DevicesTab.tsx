import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { DEVICE_TYPES } from "@/lib/device-type"
import type { AdminSession, AdminToken, DeviceType } from "@refine/schemas"
import { DeviceTypeSelector } from "@/components/device-type-selector"
import { DeviceRow } from "@/components/device-row"
import { CopyButton } from "@/components/copy-button"
import { PairingTokenDisplay } from "@/components/pairing-token-display"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Smartphone } from "lucide-react"

export default function DevicesTab() {
  const [sessions, setSessions] = useState<AdminSession[]>([])
  const [serverUrl, setServerUrl] = useState("")
  const [loading, setLoading] = useState(true)
  const [label, setLabel] = useState("")
  const [deviceType, setDeviceType] = useState<DeviceType>("mobile")
  const [newToken, setNewToken] = useState<AdminToken | null>(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")

  const load = () => {
    setLoading(true)
    Promise.all([api.sessions.list(), api.setup.status()])
      .then(([s, setup]) => {
        setSessions(s)
        setServerUrl(setup.url)
      })
      .catch(() => setError("Failed to load."))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const generate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!label.trim()) return
    setCreating(true)
    setError("")
    setNewToken(null)
    try {
      setNewToken(await api.tokens.create(label.trim(), deviceType))
      setLabel("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create token.")
    } finally {
      setCreating(false)
    }
  }

  const revoke = async (id: string) => {
    try {
      await api.sessions.remove(id)
      setSessions((prev) => prev.filter((s) => s.id !== id))
    } catch {
      setError("Failed to revoke session.")
    }
  }

  const updateExpiry = (id: string, expiresAt: number | null) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, expiresAt } : s)),
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">New Pairing Token</CardTitle>
          <CardDescription>
            Generate a token and share the QR code or link with the user to pair
            their device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {serverUrl && (
            <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2">
              <span className="text-xs text-muted-foreground shrink-0">
                Server URL
              </span>
              <code className="text-xs font-mono flex-1 truncate">
                {serverUrl}
              </code>
              <CopyButton text={serverUrl} />
            </div>
          )}

          <form onSubmit={generate} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Device type</Label>
              <DeviceTypeSelector value={deviceType} onChange={setDeviceType} />
            </div>
            <div className="flex gap-2">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="device-label">Device label</Label>
                <Input
                  id="device-label"
                  placeholder={
                    DEVICE_TYPES.find((t) => t.value === deviceType)
                      ?.placeholder
                  }
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={!label.trim() || creating}>
                  {creating ? "Creating…" : "Generate"}
                </Button>
              </div>
            </div>
          </form>

          {newToken && <PairingTokenDisplay token={newToken} />}
          {error && <p className="text-destructive text-sm">{error}</p>}
        </CardContent>
      </Card>

      <Separator />

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Connected Devices
        </h2>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : sessions.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <Smartphone className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">
              No devices connected yet.
            </p>
          </div>
        ) : (
          sessions.map((s) => (
            <DeviceRow
              key={s.id}
              session={s}
              onRevoke={revoke}
              onExpiryChange={updateExpiry}
            />
          ))
        )}
      </div>
    </div>
  )
}
