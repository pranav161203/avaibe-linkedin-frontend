import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Globe2, RotateCcw } from 'lucide-react'
import { Section } from '@/components/common'
import { SearchSelect } from '@/components/SearchSelect'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/context/auth'
import type { AppSettings, MarketSettings } from '@/lib/api'
import { COUNTRY_OPTIONS, CURRENCIES, INDUSTRIES } from '@/lib/markets'
import { cn } from '@/lib/utils'
import { WEEKDAYS } from '../constants'
import { timeZones, toList, toText } from '../utils'
import { useSaveSettings } from '@/pages/settings/queries'

/** Compact controls, the same height as the other settings fields */
const FIELD = 'min-h-9 rounded-full bg-transparent px-3.5 py-1'

/** A setting: its name above the control, a short note under it */
function Setting({ label, htmlFor, note, children }: { label: string; htmlFor?: string; note: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <Label htmlFor={htmlFor} className="mb-1.5 block">
        {label}
      </Label>
      {children}
      <p className="mt-1.5 text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

/** Who the company wants to reach, where and when. Empty fields are automatic: they follow the first target country. */
export function MarketTab({ settings }: { settings: AppSettings }) {
  const saved = settings.current.market
  const auto = settings.market
  const { isOwner } = useAuth()
  const save = useSaveSettings()
  const [draft, setDraft] = useState<MarketSettings>(saved)
  const [cities, setCities] = useState(toText(saved.target_cities))
  const zones = useMemo(() => timeZones().map((z) => ({ value: z, label: z.replaceAll('_', ' ') })), [])
  const set = <K extends keyof MarketSettings>(k: K, v: MarketSettings[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const zoneAuto = `Automatic (${auto.time_zone.replaceAll('_', ' ')})`
  const days = draft.work_days.length ? draft.work_days : auto.work_days

  const submit = () =>
    save.mutate(
      { section: 'market', body: { ...draft, target_cities: toList(cities) } },
      { onSuccess: () => toast.success('Market saved'), onError: (e) => toast.error(e.message) },
    )
  const reset = () =>
    save.mutate(
      { section: 'market', reset: true },
      { onSuccess: () => toast.success('Market set back to automatic'), onError: (e) => toast.error(e.message) },
    )

  return (
    <Section
      icon={Globe2}
      title="Market"
      description="Who you want to reach, where and when. Empty fields follow your first target country."
      actions={
        isOwner && (
          <Button size="sm" variant="ghost" onClick={reset} disabled={save.isPending}>
            <RotateCcw /> Restore defaults
          </Button>
        )
      }
    >
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <Setting label="Target countries" htmlFor="market_countries" note="Where your customers are.">
          <SearchSelect
            multiple
            id="market_countries"
            className={FIELD}
            options={COUNTRY_OPTIONS}
            value={draft.target_countries}
            onChange={(v) => set('target_countries', v)}
            placeholder={`Automatic: ${auto.target_country_names.join(', ') || 'your company country'}`}
            searchLabel="Search country"
          />
        </Setting>
        <Setting label="Target industries" htmlFor="market_industries" note="Leave empty for all industries.">
          <SearchSelect
            multiple
            id="market_industries"
            className={FIELD}
            options={INDUSTRIES}
            value={draft.target_industries}
            onChange={(v) => set('target_industries', v)}
            placeholder="All industries"
            searchLabel="Search industry"
          />
        </Setting>
        <Setting label="Target cities" htmlFor="market_cities" note="Separate with commas. Empty: the main cities.">
          <Textarea
            id="market_cities"
            rows={2}
            className="min-h-9 rounded-2xl bg-transparent px-3.5 py-1.5 text-sm"
            value={cities}
            onChange={(e) => setCities(e.target.value)}
            placeholder={auto.target_cities.slice(0, 3).join(', ')}
          />
        </Setting>
        <Setting label="Time zone" htmlFor="market_zone" note="Used for dates, posting times and the calendar.">
          <SearchSelect
            id="market_zone"
            className={FIELD}
            options={[{ value: '', label: zoneAuto }, ...zones]}
            value={draft.time_zone}
            onChange={(v) => set('time_zone', v)}
            placeholder={zoneAuto}
            searchLabel="Search time zone"
          />
        </Setting>
        <Setting label="Currency" htmlFor="market_currency" note="Used for lead values.">
          <SearchSelect
            id="market_currency"
            className={FIELD}
            options={[{ value: '', label: `Automatic (${auto.currency})` }, ...CURRENCIES.map((c) => ({ value: c, label: c }))]}
            value={draft.currency}
            onChange={(v) => set('currency', v)}
            placeholder={`Automatic (${auto.currency})`}
            searchLabel="Search currency"
          />
        </Setting>
        <Setting label="Also show holidays for" htmlFor="market_holidays" note="Optional. Countries where much of your audience is; their holidays appear on the calendar as notes.">
          <SearchSelect
            multiple
            id="market_holidays"
            className={FIELD}
            options={COUNTRY_OPTIONS}
            value={draft.holiday_countries}
            onChange={(v) => set('holiday_countries', v)}
            placeholder="None"
            searchLabel="Search country"
          />
        </Setting>
        <Setting label="Work week" note={draft.work_days.length ? 'Your working days.' : 'Automatic. Click a day to change it.'}>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Work days">
            {WEEKDAYS.map((d) => {
              const on = days.includes(d.value)
              return (
                <button
                  key={d.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set('work_days', on ? days.filter((x) => x !== d.value) : [...days, d.value].sort())}
                  className={cn(
                    'h-9 w-10 rounded-full border text-xs transition-colors',
                    on ? 'border-primary/40 bg-primary/10 font-medium text-foreground' : 'border-input text-muted-foreground hover:border-foreground/25',
                  )}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
        </Setting>
      </div>
      {isOwner && (
        <div className="mt-6 flex justify-end border-t pt-4">
          <Button size="sm" onClick={submit} disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      )}
    </Section>
  )
}
