import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

/** One setting: its name and a short note on the left, the control on the right (stacked on phones). Rows go inside
 * a Section, in a `divide-y` list. */
export function SettingRow({ label, htmlFor, note, children }: { label: string; htmlFor?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-2 py-5 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8">
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {note && <div className="mt-1 text-xs text-pretty text-muted-foreground">{note}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/** The rows of a Section */
export function SettingRows({ children }: { children: ReactNode }) {
  return <div className="divide-y">{children}</div>
}

/** Shown while a tab has unsaved changes: one save for everything on the tab */
export function SaveBar({ dirty, saving, onSave, onDiscard }: { dirty: boolean; saving: boolean; onSave: () => void; onDiscard: () => void }) {
  if (!dirty) return null
  return (
    <div className="sticky bottom-4 z-10 mt-4 flex animate-in items-center justify-between gap-3 rounded-full border bg-card py-2 pr-2 pl-5 shadow-lg duration-200 fade-in slide-in-from-bottom-2">
      <span className="text-sm font-medium">Unsaved changes</span>
      <div className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={onDiscard} disabled={saving}>
          Discard
        </Button>
        <Button size="sm" onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </div>
  )
}
