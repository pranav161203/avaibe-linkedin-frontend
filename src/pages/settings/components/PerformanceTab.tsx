import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Gauge, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Section } from '@/components/common'
import { useAuth } from '@/context/auth'
import type { PerformanceSettings } from '@/lib/api'
import { useSaveSettings } from '@/pages/settings/queries'
import { SaveBar, SettingRow, SettingRows } from './SettingsForm'

type Key = keyof PerformanceSettings
const SHARES: Key[] = ['cut_high', 'cut_above', 'cut_average', 'cut_below', 'trend_threshold']
const LABELS: [Key, string][] = [
  ['cut_high', 'High performer'],
  ['cut_above', 'Above average'],
  ['cut_average', 'Average'],
  ['cut_below', 'Below average'],
]

/** Shares are shown as whole numbers (percentiles, percent) and saved as fractions */
const toForm = (p: PerformanceSettings) =>
  Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(SHARES.includes(k as Key) ? Math.round(v * 100) : v)])) as Record<Key, string>

export function PerformanceTab({ current, defaults }: { current: PerformanceSettings; defaults: PerformanceSettings }) {
  const save = useSaveSettings()
  const { isOwner } = useAuth()
  const initial = toForm(current)
  const shown = toForm(defaults)
  const [f, setF] = useState(initial)
  const field = (k: Key, min: number, max: number, unit?: string, label?: string) => (
    <NumberInput key={k} id={`perf_${k}`} label={label} unit={unit} min={min} max={max} value={f[k]} onChange={(v) => setF({ ...f, [k]: v })} />
  )

  const submit = () => {
    const body = Object.fromEntries(
      Object.entries(f).map(([k, v]) => [k, SHARES.includes(k as Key) ? Number(v) / 100 : Number(v)]),
    ) as unknown as PerformanceSettings
    if (Object.values(f).some((v) => v.trim() === '' || Number.isNaN(Number(v)))) return toast.error('Every field needs a number.')
    save.mutate({ section: 'performance', body }, { onSuccess: () => toast.success('Saved'), onError: (e) => toast.error(e.message) })
  }
  const reset = () =>
    save.mutate({ section: 'performance', reset: true }, { onSuccess: () => toast.success('Default rules restored'), onError: (e) => toast.error(e.message) })

  return (
    <div>
      <Section
        icon={Gauge}
        title="Performance rules"
        description="Each post is compared with its page’s own history at the same checkpoint."
        actions={
          isOwner && (
            <Button size="sm" variant="ghost" onClick={reset} disabled={save.isPending}>
              <RotateCcw /> Restore defaults
            </Button>
          )
        }
      >
        <SettingRows>
          <SettingRow
            label="Posts before labelling"
            htmlFor="perf_min_history"
            note={`Until a page has this many, posts show “Insufficient history”. Default ${shown.min_history}.`}
          >
            {field('min_history', 3, 200, 'posts')}
          </SettingRow>
          <SettingRow
            label="Posts per time slot"
            htmlFor="perf_min_slot_posts"
            note={`A time slot is recommended only after this many posts. Default ${shown.min_slot_posts}.`}
          >
            {field('min_slot_posts', 1, 50, 'posts')}
          </SettingRow>
          <SettingRow
            label="Label thresholds"
            note={`Percentile of the page’s history a post must reach. Below the last one: “Needs investigation”. Defaults ${LABELS.map(([k]) => shown[k]).join(', ')}.`}
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{LABELS.map(([k, label]) => field(k, 1, 99, 'th', label))}</div>
          </SettingRow>
          <SettingRow label="Trend threshold" htmlFor="perf_trend_threshold" note={`Smaller changes show as “Stable”. Default ${shown.trend_threshold}%.`}>
            {field('trend_threshold', 1, 100, '%')}
          </SettingRow>
        </SettingRows>
      </Section>
      {isOwner && <SaveBar dirty={JSON.stringify(f) !== JSON.stringify(initial)} saving={save.isPending} onSave={submit} onDiscard={() => setF(initial)} />}
    </div>
  )
}

function NumberInput({
  id,
  label,
  unit,
  min,
  max,
  value,
  onChange,
}: {
  id: string
  label?: ReactNode
  unit?: string
  min: number
  max: number
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1 block text-xs text-muted-foreground">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-20 tabular-nums"
        />
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </div>
    </div>
  )
}
