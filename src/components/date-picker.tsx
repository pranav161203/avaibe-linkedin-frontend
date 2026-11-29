/**
 * Date fields in the app's style, replacing the browser's own date and date-time boxes.
 * - DatePicker: a date ("YYYY-MM-DD", '' = not set), picked on a calendar with month and year lists.
 * - DateTimeFields: a date and an exact time ("YYYY-MM-DDTHH:mm", the same string a datetime-local box uses).
 *   The time is typed (24-hour), so real times like 10:23 keep their minutes.
 */
import { useState } from 'react'
import { format, parse } from 'date-fns'
import type { Matcher } from 'react-day-picker'
import { CalendarDays, ChevronDown, X } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const toDate = (ymd: string) => (ymd ? parse(ymd, 'yyyy-MM-dd', new Date()) : undefined)

export function DatePicker({
  value,
  onChange,
  min,
  max,
  placeholder = 'Select date',
  clearable,
  id,
  className,
}: {
  value: string
  onChange: (v: string) => void
  /** "YYYY-MM-DD" */
  min?: string
  /** "YYYY-MM-DD" */
  max?: string
  placeholder?: string
  /** Show a "Clear" action (for optional dates) */
  clearable?: boolean
  id?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const date = toDate(value)
  const minDate = min ? toDate(min) : undefined
  const maxDate = max ? toDate(max) : undefined
  const thisYear = new Date().getFullYear()
  const disabled: Matcher[] = []
  if (minDate) disabled.push({ before: minDate })
  if (maxDate) disabled.push({ after: maxDate })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            id={id}
            type="button"
            className={cn(
              'flex h-8 w-full min-w-36 items-center gap-2 rounded-full border border-input bg-transparent px-3.5 text-left text-sm transition-colors outline-none select-none hover:border-foreground/25',
              'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[popup-open]:border-ring data-[popup-open]:ring-3 data-[popup-open]:ring-ring/50 dark:bg-input/30',
              className,
            )}
          />
        }
      >
        <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
        <span className={cn('min-w-0 flex-1 truncate tabular-nums', !date && 'text-muted-foreground')}>{date ? format(date, 'd MMM yyyy') : placeholder}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-[calc(100vw-2rem)] p-0">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          showOutsideDays={false}
          weekStartsOn={1}
          selected={date}
          defaultMonth={date ?? maxDate ?? new Date()}
          startMonth={minDate ?? new Date(thisYear - 10, 0)}
          endMonth={maxDate ?? new Date(thisYear + 2, 11)}
          disabled={disabled.length ? disabled : undefined}
          onSelect={(d) => {
            if (!d) return
            onChange(format(d, 'yyyy-MM-dd'))
            setOpen(false)
          }}
          className="p-3"
        />
        {clearable && value && (
          <div className="border-t px-3 py-2">
            <button
              type="button"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" /> Clear date
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

/** "9:5" -> null, "930" -> "09:30", "14:30" -> "14:30" */
function cleanTime(t: string): string | null {
  const m = t.trim().match(/^(\d{1,2}):?(\d{2})$/)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

export function DateTimeFields({
  value,
  onChange,
  max,
  clearable,
  id,
}: {
  value: string
  onChange: (v: string) => void
  /** "YYYY-MM-DD" */
  max?: string
  clearable?: boolean
  id?: string
}) {
  const day = value.slice(0, 10)
  const time = value.slice(11, 16)
  const [typed, setTyped] = useState(time)
  const [bad, setBad] = useState(false)
  // Follow changes made elsewhere (e.g. a suggestion filling the time)
  const [seen, setSeen] = useState(time)
  if (time !== seen) {
    setSeen(time)
    setTyped(time)
  }

  const commit = (t: string) => {
    const clean = cleanTime(t)
    if (!clean) {
      // Not a time (or cleared): show the time that is actually saved, so the screen never disagrees with it
      setBad(!!t.trim())
      setTyped(time)
      return
    }
    setBad(false)
    setTyped(clean)
    if (day) onChange(`${day}T${clean}`)
  }

  return (
    <div className="flex gap-2">
      <DatePicker
        id={id}
        value={day}
        max={max}
        clearable={clearable}
        onChange={(d) => onChange(d ? `${d}T${cleanTime(typed) ?? '10:00'}` : '')}
        className="flex-1"
      />
      <Input
        aria-label="Time (24-hour)"
        placeholder="14:30"
        inputMode="numeric"
        maxLength={5}
        disabled={!day}
        aria-invalid={bad}
        title={bad ? 'Enter a time like 09:30 or 14:30' : '24-hour time'}
        className="w-20 text-center tabular-nums"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && commit((e.target as HTMLInputElement).value)}
      />
    </div>
  )
}
