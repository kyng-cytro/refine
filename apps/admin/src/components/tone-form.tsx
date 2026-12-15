import { useState } from "react"
import type { CreateTone } from "@refine/schemas"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const EMPTY_TONE: CreateTone = { name: "", slug: "", instructions: "" }

const toSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

interface Props {
  initial?: CreateTone
  submitLabel: string
  onSubmit: (tone: CreateTone) => void
  onCancel: () => void
}

export function ToneForm({
  initial = EMPTY_TONE,
  submitLabel,
  onSubmit,
  onCancel,
}: Props) {
  const [form, setForm] = useState(initial)
  const [slugEdited, setSlugEdited] = useState(initial.slug !== "")
  const complete = form.name && form.slug && form.instructions

  const update = (patch: Partial<CreateTone>) =>
    setForm((prev) => ({ ...prev, ...patch }))

  const changeName = (name: string) =>
    update(slugEdited ? { name } : { name, slug: toSlug(name) })

  const changeSlug = (slug: string) => {
    setSlugEdited(true)
    update({ slug })
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (complete) onSubmit(form)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Name</Label>
          <Input
            placeholder="Formal"
            value={form.name}
            onChange={(e) => changeName(e.target.value)}
            autoFocus
          />
        </div>
        <div className="space-y-1.5">
          <Label>Slug</Label>
          <Input
            placeholder="formal"
            value={form.slug}
            onChange={(e) => changeSlug(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Instructions</Label>
        <Textarea
          rows={3}
          placeholder="Rewrite the text in a formal, professional tone…"
          value={form.instructions}
          onChange={(e) => update({ instructions: e.target.value })}
        />
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={!complete}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
