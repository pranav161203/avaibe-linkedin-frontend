import { useMemo, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface SearchOption {
  value: string
  label: string
  /** Short text on the right of the row, e.g. an ISO code */
  hint?: string
}

type Props = {
  options: SearchOption[]
  id?: string
  placeholder: string
  /** Text shown in the search box */
  searchLabel: string
  disabled?: boolean
  className?: string
} & ({ multiple?: false; value: string; onChange: (v: string) => void } | { multiple: true; value: string[]; onChange: (v: string[]) => void })

/** A searchable list in the app's style: one value, or several (shown as removable chips). Used where a list is too
 * long for SimpleSelect or Segmented: time zones, currencies, target countries and industries. */
export function SearchSelect(props: Props) {
  const { options, id, placeholder, searchLabel, disabled, className } = props
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const matches = useMemo(
    () => (q ? options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)) : options),
    [q, options],
  )
  const chosen = props.multiple ? props.value : props.value ? [props.value] : []
  const label = (v: string) => options.find((o) => o.value === v)?.label ?? v

  const pick = (v: string) => {
    if (props.multiple) {
      props.onChange(props.value.includes(v) ? props.value.filter((x) => x !== v) : [...props.value, v])
      setQuery('')
      return
    }
    props.onChange(v)
    setOpen(false)
    setQuery('')
  }

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setQuery('')
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            id={id}
            type="button"
            className={cn(
              'flex min-h-11 w-full items-center gap-2 rounded-3xl border border-input bg-card px-4 py-1.5 text-left text-sm transition-colors outline-none select-none hover:border-foreground/25 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[popup-open]:border-ring data-[popup-open]:ring-3 data-[popup-open]:ring-ring/50',
              className,
            )}
          />
        }
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {chosen.length === 0 && <span className="truncate text-muted-foreground">{placeholder}</span>}
          {!props.multiple && chosen.length > 0 && <span className="truncate">{label(chosen[0])}</span>}
          {props.multiple &&
            chosen.map((v) => (
              <span key={v} className="inline-flex max-w-full items-center gap-1 rounded-full bg-muted py-0.5 pr-1 pl-2.5 text-xs font-medium">
                <span className="truncate">{label(v)}</span>
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={`Remove ${label(v)}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    pick(v)
                  }}
                  className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                >
                  <X className="size-3" />
                </span>
              </span>
            ))}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) {
                e.preventDefault()
                pick(matches[0].value)
              }
            }}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <ul className="max-h-64 overflow-y-auto p-1.5">
          {matches.length === 0 && <li className="px-2.5 py-6 text-center text-sm text-muted-foreground">No match for “{query}”.</li>}
          {matches.map((o) => {
            const on = chosen.includes(o.value)
            return (
              <li key={o.value}>
                <button
                  type="button"
                  onClick={() => pick(o.value)}
                  className={cn('flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm outline-none select-none hover:bg-muted focus-visible:bg-muted', on && 'font-medium')}
                >
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
                  <Check className={cn('size-4 shrink-0 text-primary', !on && 'invisible')} />
                </button>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
