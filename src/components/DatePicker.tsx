/**
 * Every date field in the app (never the browser's own date boxes). Pick by what the date is for:
 * - DatePicker: a date ("YYYY-MM-DD", '' = not set), on a calendar with month and year lists (also date of birth).
 * - DateTimeFields: when something happened: a date and an exact, typed 24-hour time ("YYYY-MM-DDTHH:mm"), so real
 *   times like 10:23 keep their minutes.
 * - DateTimePicker: when to post: a calendar plus 15-minute slots from 06:00 to 23:45, in the chosen time zone.
 */
import { useEffect, useRef, useState } from 'react'
import { format, parse } from 'date-fns'
import type { Matcher } from 'react-day-picker'
import { CalendarClock, CalendarDays, ChevronDown, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { scrollWithin } from '@/lib/scroll'
import { cn } from '@/lib/utils'

const toDate = (ymd: string) => (ymd ? parse(ymd, 'yyyy-MM-dd', new Date()) : undefined)

export function DatePicker({
  value,
  onChange,
  min,
  max,
  placeholder = 'Select date',
  clearable,
  invalid,
  defaultMonth,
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
  invalid?: boolean
  /** "YYYY-MM-DD": the month the calendar opens on while no date is chosen (default: the latest allowed, or today) */
  defaultMonth?: string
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
            aria-invalid={invalid}
            className={cn(
              'flex h-8 w-full min-w-36 items-center gap-2 rounded-full border border-input bg-transparent px-3.5 text-left text-sm transition-colors outline-none select-none hover:border-foreground/25',
              'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[popup-open]:border-ring data-[popup-open]:ring-3 data-[popup-open]:ring-ring/50 dark:bg-input/30',
              invalid && 'border-destructive ring-3 ring-destructive/20',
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
          defaultMonth={date ?? toDate(defaultMonth ?? '') ?? maxDate ?? new Date()}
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

const TIMES = Array.from({ length: (24 - 6) * 4 }, (_, i) => {
  const m = 6 * 60 + i * 15
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})

export function DateTimePicker({
  value,
  onChange,
  placeholder = 'Select date and time',
  zoneLabel,
  minDate,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  zoneLabel?: string
  minDate?: Date
}) {
  const [open, setOpen] = useState(false)
  const date = value ? parse(value.slice(0, 10), 'yyyy-MM-dd', new Date()) : undefined
  const time = value ? value.slice(11, 16) : ''
  const list = useRef<HTMLDivElement>(null)

  // Open on the chosen time (or 10:00) so it's visible without scrolling
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => scrollWithin(list.current, list.current?.querySelector<HTMLElement>(`[data-time="${time || '10:00'}"]`) ?? null), 30)
    return () => clearTimeout(t)
  }, [open, time])

  const set = (d: Date | undefined, t: string) => onChange(d ? `${format(d, 'yyyy-MM-dd')}T${t || '10:00'}` : '')
  // Times not on the 15-minute list (e.g. 10:20 from a suggestion) still show, in order
  const times = time && !TIMES.includes(time) ? [...TIMES, time].sort() : TIMES

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cn(
              'flex h-10 w-full items-center gap-2 rounded-xl border border-input bg-card px-3 text-left text-sm shadow-xs transition-colors hover:bg-accent/50',
              'focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none',
            )}
          />
        }
      >
        <CalendarClock className="size-4 shrink-0 text-muted-foreground" />
        {date ? (
          <span className="min-w-0 flex-1 truncate tabular-nums">
            {format(date, date.getFullYear() === new Date().getFullYear() ? 'EEE d MMM' : 'EEE d MMM yyyy')} · <b className="font-semibold">{time}</b>
          </span>
        ) : (
          <span className="flex-1 text-muted-foreground">{placeholder}</span>
        )}
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-[calc(100vw-2rem)] p-0">
        <div className="flex flex-col sm:flex-row">
          <Calendar
            mode="single"
            weekStartsOn={1}
            showOutsideDays={false}
            selected={date}
            defaultMonth={date ?? minDate ?? new Date()}
            onSelect={(d) => set(d, time)}
            disabled={minDate ? { before: minDate } : undefined}
            className="p-3"
          />
          <div className="flex flex-col border-t sm:w-32 sm:border-t-0 sm:border-l">
            <div className="px-3 pt-3 pb-1.5 text-xs font-medium text-muted-foreground">Time{zoneLabel && ` (${zoneLabel})`}</div>
            <div ref={list} className="flex max-h-40 flex-row gap-1 overflow-x-auto px-2 pb-2 sm:max-h-[17rem] sm:flex-col sm:overflow-x-visible sm:overflow-y-auto">
              {times.map((t) => (
                <button
                  key={t}
                  type="button"
                  data-time={t}
                  disabled={!date}
                  onClick={() => set(date, t)}
                  className={cn(
                    'shrink-0 rounded-lg px-2.5 py-1.5 text-sm tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                    t === time ? 'bg-primary font-semibold text-primary-foreground' : 'hover:bg-accent',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
          <Button size="xs" variant="ghost" disabled={!value} onClick={() => onChange('')}>
            <X /> Clear
          </Button>
          <span className="text-xs text-muted-foreground">{date ? (time ? 'Pick another day or time, or close' : 'Now pick a time') : 'Pick a day first'}</span>
          <Button size="xs" onClick={() => setOpen(false)}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
