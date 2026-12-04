import { useMemo, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { COUNTRIES, GULF } from '@/lib/countries'
import { cn } from '@/lib/utils'

/** A country (ISO code, e.g. "AE"), picked from a searchable list in the app's style.
 * variant "dial": for a phone number: shows and searches the dialling code (+971), and sits inside the number field. */
export function CountryPicker({
  value,
  onChange,
  id,
  className,
  disabled,
  variant = 'name',
}: {
  value: string
  onChange: (iso: string) => void
  id?: string
  className?: string
  disabled?: boolean
  variant?: 'name' | 'dial'
}) {
  const dial = variant === 'dial'
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const current = COUNTRIES.find((c) => c.iso === value) ?? (dial ? COUNTRIES[0] : undefined)
  const q = query.trim().toLowerCase().replace(/^\+/, '')
  const matches = useMemo(
    () => (q ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q || (dial && c.code.startsWith(q))) : COUNTRIES),
    [q, dial],
  )

  const pick = (iso: string) => {
    onChange(iso)
    setOpen(false)
    setQuery('')
  }

  const row = (c: (typeof COUNTRIES)[number]) => {
    const on = c.iso === value
    return (
      <li key={c.iso}>
        <button
          type="button"
          onClick={() => pick(c.iso)}
          className={cn('flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm outline-none select-none hover:bg-muted focus-visible:bg-muted', on && 'font-medium')}
        >
          <span className="flex h-5 w-7 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-semibold tracking-wide text-muted-foreground">{c.iso}</span>
          <span className="min-w-0 flex-1 truncate">{c.name}</span>
          {dial && <span className="text-muted-foreground tabular-nums">+{c.code}</span>}
          <Check className={cn('size-4 shrink-0 text-primary', !on && 'invisible')} />
        </button>
      </li>
    )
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
            aria-label={dial && current ? `Country code: ${current.name} +${current.code}` : undefined}
            className={cn(
              dial
                ? 'flex shrink-0 items-center gap-2 rounded-l-full pr-3 pl-4 text-sm outline-none hover:bg-muted/60 focus-visible:bg-muted/60'
                : 'flex h-11 w-full items-center gap-2.5 rounded-full border border-input bg-card px-4 text-left text-sm transition-colors outline-none select-none hover:border-foreground/25 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[popup-open]:border-ring data-[popup-open]:ring-3 data-[popup-open]:ring-ring/50',
              className,
            )}
          />
        }
      >
        {dial && current ? (
          <>
            <span className="tabular-nums">+{current.code}</span>
            <span className="text-xs text-muted-foreground">{current.iso}</span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </>
        ) : (
          <>
            <span className={cn('min-w-0 flex-1 truncate', !current && !value && 'text-muted-foreground')}>{current?.name ?? (value || 'Select country')}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className={cn('p-0', dial ? 'w-80 max-w-[calc(100vw-2rem)]' : 'w-72 max-w-[calc(100vw-2rem)]')}>
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) {
                e.preventDefault()
                pick(matches[0].iso)
              }
            }}
            placeholder={dial ? 'Search country or code' : 'Search country'}
            aria-label={dial ? 'Search country or code' : 'Search country'}
            className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className={cn('overflow-y-auto p-1.5', dial ? 'max-h-72' : 'max-h-64')}>
          {matches.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">No country matches “{query}”.</p>
          ) : q ? (
            <ul>{matches.map(row)}</ul>
          ) : (
            <>
              <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Gulf</p>
              <ul>{COUNTRIES.slice(0, GULF).map(row)}</ul>
              <p className="mt-1 border-t px-2.5 pt-2.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Other countries</p>
              <ul>{COUNTRIES.slice(GULF).map(row)}</ul>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
