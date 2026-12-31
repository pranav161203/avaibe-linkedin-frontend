import { useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  value: string[]
  onChange: (v: string[]) => void
  placeholder: string
  id?: string
  /** At most this many entries */
  max?: number
  disabled?: boolean
  /** chips: short words in one box (services, cities, keywords). list: one sentence per row, editable in place. */
  layout?: 'chips' | 'list'
  className?: string
}

/** A list of free-text entries: type one and press Enter to add it; pasted lines become separate entries. For lists
 * whose values aren't from a fixed set (SearchSelect covers those). */
export function TagInput({ value, onChange, placeholder, id, max, disabled, layout = 'chips', className }: Props) {
  const [text, setText] = useState('')
  const full = max != null && value.length >= max

  const add = (raw: string) => {
    const next = [...value]
    for (const item of raw.split('\n').map((s) => s.trim())) {
      if (item && !next.some((v) => v.toLowerCase() === item.toLowerCase())) next.push(item)
    }
    onChange(max != null ? next.slice(0, max) : next)
    setText('')
  }
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i))
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      add(text)
    } else if (e.key === 'Backspace' && !text && value.length && layout === 'chips') remove(value.length - 1)
  }
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text')
    if (pasted.includes('\n')) {
      e.preventDefault()
      add(pasted)
    }
  }
  const input = !full && !disabled && (
    <input
      id={id}
      autoComplete="off"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={onKey}
      onPaste={onPaste}
      onBlur={() => text.trim() && add(text)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="min-w-32 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
    />
  )

  if (layout === 'list')
    return (
      <div className={cn('overflow-hidden rounded-2xl border border-input', disabled && 'opacity-50', className)}>
        {value.map((v, i) => (
          <div key={i} className="group flex items-start gap-2 border-b py-1.5 pr-1.5 pl-3.5 last:border-b-0">
            <textarea
              rows={1}
              value={v}
              disabled={disabled}
              aria-label={`Entry ${i + 1}`}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value.replace(/\n/g, ' ') : x)))}
              onBlur={() => !v.trim() && remove(i)}
              className="field-sizing-content min-h-7 flex-1 resize-none bg-transparent py-1 text-sm outline-none"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label="Remove"
                className="mt-0.5 rounded-full p-1.5 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 hover:bg-muted hover:text-foreground focus-visible:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        ))}
        {input && (
          <label className="flex items-center gap-2 px-3.5 py-1.5 text-muted-foreground">
            <Plus className="size-3.5 shrink-0" />
            {input}
          </label>
        )}
        {value.length === 0 && !input && <p className="px-3.5 py-2 text-sm text-muted-foreground">None</p>}
      </div>
    )

  return (
    <div
      className={cn(
        'flex min-h-9 flex-wrap items-center gap-1.5 rounded-2xl border border-input px-2 py-1 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
        disabled && 'opacity-50',
        className,
      )}
    >
      {value.map((v, i) => (
        <span key={v} className="inline-flex max-w-full items-center gap-1 rounded-full bg-muted py-0.5 pr-1 pl-2.5 text-xs font-medium">
          <span className="truncate">{v}</span>
          {!disabled && (
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label={`Remove ${v}`}
              className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          )}
        </span>
      ))}
      {input || (value.length === 0 && <span className="px-1.5 text-sm text-muted-foreground">None</span>)}
    </div>
  )
}
