import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { DropdownProps } from 'react-day-picker'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { scrollWithin } from '@/lib/scroll'
import { cn } from '@/lib/utils'

/**
 * The month and year pickers at the top of a calendar, as a list in the app's style instead of the browser's own
 * dropdown. Opens with the current month or year highlighted and scrolled into view.
 */
export function CalendarDropdown({ options = [], value, onChange, disabled, 'aria-label': ariaLabel }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const current = options.find((o) => String(o.value) === String(value))

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => scrollWithin(list.current, list.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? null), 20)
    return () => clearTimeout(t)
  }, [open])

  const pick = (v: number) => {
    // The calendar listens for a select's change event: hand it the same shape
    onChange?.({ target: { value: String(v) } } as ChangeEvent<HTMLSelectElement>)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            aria-label={ariaLabel}
            className="flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-medium select-none hover:bg-muted focus-visible:bg-muted focus-visible:outline-none data-[popup-open]:bg-muted"
          />
        }
      >
        {current?.label}
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="center" className="w-auto min-w-28 p-1.5">
        <ul ref={list} role="listbox" aria-label={ariaLabel} className="max-h-60 overflow-y-auto">
          {options.map((o) => {
            const on = String(o.value) === String(value)
            return (
              <li key={o.value} role="option" aria-selected={on}>
                <button
                  type="button"
                  disabled={o.disabled}
                  onClick={() => pick(o.value)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left text-sm tabular-nums outline-none select-none hover:bg-muted focus-visible:bg-muted disabled:pointer-events-none disabled:opacity-35',
                    on && 'bg-muted font-medium',
                  )}
                >
                  {o.label}
                  <Check className={cn('size-3.5 text-primary', !on && 'invisible')} />
                </button>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
