import { useState } from 'react'
import { formatDistanceToNowStrict, format, parseISO } from 'date-fns'
import { Activity, CheckCircle2, CircleAlert } from 'lucide-react'
import { Section } from '@/components/common'
import { Skeleton } from '@/components/ui/skeleton'
import { useTz } from '@/context/timezone'
import type { LinkedInUsage } from '@/lib/api'
import { fmtNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLinkedInUsage } from '../queries'

/** From this share of the daily budget on, the status says it is getting close */
const CLOSE = 0.8

/** How many LinkedIn API calls the app made today, against its daily budget. LinkedIn limits calls per day and
 * doesn't report what is left, so the app counts. */
export function LinkedInTab() {
  const { data, isLoading } = useLinkedInUsage()
  const tz = useTz()
  if (isLoading || !data) return <Skeleton className="h-72" />

  const share = Math.min(1, data.calls_today / data.limit)
  const resets = tz.time(data.resets_at)
  const status = data.throttled
    ? { bad: true, text: `LinkedIn's daily limit was reached. Syncing starts again at ${resets}.` }
    : data.paused
      ? { bad: true, text: `Automatic syncing is paused until ${resets}. Sync now still works.` }
      : share >= CLOSE
        ? { bad: true, text: 'Getting close to the daily limit.' }
        : { bad: false, text: 'Well within the daily limit.' }
  const last = data.last_sync

  return (
    <Section icon={Activity} title="LinkedIn API usage" description={`Calls to LinkedIn today. The count starts again at ${resets}.`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm">
          <span className="text-2xl font-semibold tabular-nums">{fmtNumber(data.calls_today)}</span>
          <span className="text-muted-foreground"> of {fmtNumber(data.limit)} calls today</span>
        </p>
        <p className={cn('inline-flex items-center gap-1.5 text-sm', status.bad ? 'text-warn-fg' : 'text-good-fg')}>
          {status.bad ? <CircleAlert className="size-4" /> : <CheckCircle2 className="size-4" />} {status.text}
        </p>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={data.calls_today}
        aria-valuemax={data.limit}
        aria-label="Calls today"
      >
        <div
          className={cn('h-full rounded-full', status.bad ? 'bg-warn' : 'bg-primary')}
          style={{ width: `${Math.max(share * 100, data.calls_today ? 1 : 0)}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {last
          ? `Last sync ${formatDistanceToNowStrict(parseISO(last.at))} ago (${last.page}): ${last.ok ? `${fmtNumber(last.calls)} calls` : last.error || 'failed'}.`
          : 'No syncs yet. Connect a page under General.'}
      </p>
      <Days days={data.days} />
    </Section>
  )
}

function Days({ days }: { days: LinkedInUsage['days'] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...days.map((d) => d.calls))
  const shown = hover != null ? days[hover] : null
  return (
    <div className="mt-6">
      <p className="text-xs font-medium">Last 30 days</p>
      <div className="mt-2 flex h-20 items-end gap-1" role="img" aria-label="LinkedIn API calls per day for the last 30 days">
        {days.map((d, i) => (
          <div key={d.date} className="flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div
              className={cn('w-full rounded-t-[4px] bg-primary transition-opacity', hover != null && hover !== i && 'opacity-50')}
              style={{ height: d.calls ? `${(d.calls / max) * 100}%` : 2, ...(d.calls ? {} : { background: 'var(--border)' }) }}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 h-4 text-xs text-muted-foreground">
        {shown ? `${format(parseISO(shown.date), 'EEE d MMM')}: ${fmtNumber(shown.calls)} calls` : 'Hover over a day to see its calls'}
      </p>
    </div>
  )
}
