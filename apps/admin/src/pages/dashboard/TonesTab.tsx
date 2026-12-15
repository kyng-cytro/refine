import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { CreateTone, Tone } from "@refine/schemas"
import { ToneForm } from "@/components/tone-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Pencil, Plus, Trash2 } from "lucide-react"

export default function TonesTab() {
  const [tones, setTones] = useState<Tone[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    api.tones
      .list()
      .then(setTones)
      .catch(() => setError("Failed to load tones."))
      .finally(() => setLoading(false))
  }, [])

  const create = async (data: CreateTone) => {
    setError("")
    try {
      const tone = await api.tones.create(data)
      setTones((prev) => [...prev, tone])
      setShowNew(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create tone.")
    }
  }

  const update = async (
    id: string,
    { name, slug, instructions }: CreateTone,
  ) => {
    setError("")
    try {
      const updated = await api.tones.update(id, { name, slug, instructions })
      setTones((prev) => prev.map((t) => (t.id === id ? updated : t)))
      setEditingId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tone.")
    }
  }

  const remove = async (id: string) => {
    setError("")
    try {
      await api.tones.remove(id)
      setTones((prev) => prev.filter((t) => t.id !== id))
    } catch {
      setError("Failed to delete tone.")
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>

  return (
    <div className="space-y-3">
      {error && <p className="text-destructive text-sm">{error}</p>}

      {tones.map((tone) => (
        <Card key={tone.id} className="overflow-hidden py-2">
          {editingId === tone.id ? (
            <CardContent className="pt-4">
              <ToneForm
                initial={tone}
                submitLabel="Save"
                onSubmit={(data) => update(tone.id, data)}
                onCancel={() => setEditingId(null)}
              />
            </CardContent>
          ) : (
            <CardContent className="flex items-start justify-between gap-4 py-2 px-4">
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-medium">{tone.name}</p>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {tone.instructions}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setEditingId(tone.id)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(tone.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      ))}

      <Separator />

      {showNew ? (
        <Card>
          <CardContent className="pt-4">
            <ToneForm
              submitLabel="Add Tone"
              onSubmit={create}
              onCancel={() => setShowNew(false)}
            />
          </CardContent>
        </Card>
      ) : (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowNew(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Tone
        </Button>
      )}
    </div>
  )
}
