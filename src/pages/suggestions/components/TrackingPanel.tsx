import { useState } from 'react'
import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { ClipboardCheck, Loader2, ScanEye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/common'
import { Segmented } from '@/components/Segmented'
import { useAuth } from '@/context/auth'
import { COMBINED, itemState, useSuggestionItems } from '@/hooks/suggestion-items'
import type { PageNumbers, SuggestionRecord, Verdict } from '@/lib/api'
import { fmtNumber, fmtPct } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useSaveVerdict, useSuggestionRecords } from '../queries'

const AREA_LABEL: Record<string, string> = { content: 'Content', strategy: 'Posting', brand: 'Brand', leads: 'Leads', sales: 'Leads', data: 'Data' }

const VERDICTS: { value: Verdict; label: string; cls: string }[] = [
  { value: 'worked', label: 'Worked', cls: 'bg-good/15 text-good-fg ring-good/40' },
  { value: 'no_change', label: 'No change', cls: 'bg-secondary text-foreground ring-border' },
  { value: 'didnt_work', label: 'Didn’t work', cls: 'bg-bad/15 text-bad-fg ring-bad/40' },
]

/** The page numbers compared before and after; rates are shown as percentages */
/** total: a sum over the period, compared only once the 30 days after are complete (a median compares any time) */
const NUMBERS: { key: keyof Omit<PageNumbers, 'checkpoint'>; label: string; pct?: boolean; total?: boolean }[] = [
  { key: 'posts', label: 'Posts published', total: true },
  { key: 'median_impressions', label: 'Impressions per post (median)' },
  { key: 'median_engagement_rate', label: 'Engagement rate (median)', pct: true },
  { key: 'new_followers', label: 'New followers', total: true },
  { key: 'page_views', label: 'Page views', total: true },
]

type Show = 'all' | 'implemented' | 'not_implemented'

/** Suggestions → Tracking: which suggestions are pending, implemented or not, and whether implemented ones worked */
export function TrackingPanel({ accountId }: { accountId: number }) {
  const { data: records = [], isLoading } = useSuggestionRecords(accountId)
  const { items } = useSuggestionItems(accountId)
  const [show, setShow] = useState<Show>('all')

  const pending = items.filter((it) => COMBINED.includes(it.area) && itemState(it.decision?.status) !== 'closed').length
  const implemented = records.filter((r) => r.status === 'implemented')
  const seen = implemented.filter((r) => r.how).length
  const judged = implemented.filter((r) => r.verdict)
  const worked = judged.filter((r) => r.verdict === 'worked').length
  const removed = records.length - implemented.length
  const list = show === 'all' ? records : records.filter((r) => r.status === show)

  return (
    <div className="space-y-4">
      <dl className={cn('grid grid-cols-2 gap-3', removed ? 'md:grid-cols-4' : 'md:grid-cols-3')}>
        <Stat label="Pending" value={fmtNumber(pending)} />
        <Stat label="Done" value={fmtNumber(implemented.length)} hint={seen ? `${seen} seen by the app` : undefined} />
        {removed > 0 && <Stat label="Removed" value={fmtNumber(removed)} />}
        <Stat label="Worked" value={judged.length ? `${worked} of ${judged.length}` : '–'} hint={judged.length ? 'Of those judged' : 'None judged yet'} />
      </dl>

      {removed > 0 && implemented.length > 0 && (
        <Segmented
          label="Show"
          options={[
            { value: 'all', label: 'All' },
            { value: 'implemented', label: 'Done' },
            { value: 'not_implemented', label: 'Removed' },
          ]}
          value={show}
          onChange={setShow}
        />
      )}

      {isLoading ? (
        <Skeleton className="h-28 rounded-xl" />
      ) : list.length === 0 ? (
        <EmptyState icon={ClipboardCheck}>
          {records.length ? 'Nothing here.' : 'Suggestions appear here once done: a post saved from an idea, later posts that follow a suggestion, or a gap that closed.'}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {list.map((r) => (
            <RecordCard key={r.id} r={r} accountId={accountId} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl bg-card p-4 ring-1 ring-border">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
      {hint && <dd className="mt-0.5 text-xs text-muted-foreground">{hint}</dd>}
    </div>
  )
}

function RecordCard({ r, accountId }: { r: SuggestionRecord; accountId: number }) {
  const decided = parseISO(r.decided_at)
  const day = Math.min(30, Math.max(1, differenceInCalendarDays(new Date(), decided) + 1))
  return (
    <li>
      <Card className="gap-0 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="leading-snug font-medium">{r.title}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">
              {[AREA_LABEL[r.area], `${r.status === 'implemented' ? 'Done' : 'Removed'} ${format(decided, 'd MMM yyyy')}`, r.decided_by && `by ${r.decided_by}`]
                .filter(Boolean)
                .join(' · ')}
            </div>
            {r.how && (
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground" title="Seen by the app">
                <ScanEye className="size-3.5 shrink-0" /> {r.how}
              </div>
            )}
          </div>
          {r.status === 'implemented' ? (
            <Badge variant="outline" className="tabular-nums">
              {r.measure_complete ? 'Measured over 30 days' : `Measuring: day ${day} of 30`}
            </Badge>
          ) : (
            <Badge variant="secondary">Removed</Badge>
          )}
        </div>
        {r.before && r.after && <Numbers before={r.before} after={r.after} complete={r.measure_complete} />}
        {r.status === 'implemented' && <VerdictRow r={r} accountId={accountId} />}
      </Card>
    </li>
  )
}

function Numbers({ before, after, complete }: { before: PageNumbers; after: PageNumbers; complete: boolean }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs whitespace-nowrap text-muted-foreground">
            <th className="py-1.5 text-left font-medium">Page, 30 days</th>
            <th className="py-1.5 pl-2 text-right font-medium">Before</th>
            <th className="py-1.5 pl-2 text-right font-medium">{complete ? 'After' : 'So far'}</th>
            <th className="py-1.5 pl-2 text-right font-medium">Change</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {NUMBERS.map((n) => {
            const b = before[n.key]
            const a = after[n.key]
            const show = (v: number | null) => (v == null ? '–' : n.pct ? fmtPct(v) : fmtNumber(v))
            const change = a != null && b && (complete || !n.total) ? (a - b) / b : null
            return (
              <tr key={n.key}>
                <td className="py-1.5">{n.label}</td>
                <td className="py-1.5 text-right tabular-nums text-muted-foreground">{show(b)}</td>
                <td className="py-1.5 text-right tabular-nums">{show(a)}</td>
                <td className={cn('py-1.5 text-right text-xs tabular-nums', change == null ? 'text-muted-foreground' : change > 0 ? 'text-good-fg' : change < 0 ? 'text-bad-fg' : 'text-muted-foreground')}>
                  {change == null ? '–' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${fmtPct(Math.abs(change))}`}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {!complete && <p className="mt-1.5 text-xs text-muted-foreground">Totals are compared once the 30 days after are complete.</p>}
    </div>
  )
}

function VerdictRow({ r, accountId }: { r: SuggestionRecord; accountId: number }) {
  const auth = useAuth()
  const save = useSaveVerdict(accountId)
  const [note, setNote] = useState(r.note)
  const canEdit = auth.can('admin')
  const send = (verdict: Verdict | null, msg?: string) =>
    save.mutate({ id: r.id, verdict, note }, { onSuccess: () => msg && toast.success(msg), onError: (e) => toast.error(e.message) })

  if (!canEdit && !r.verdict) return null
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
      <span className="text-xs text-muted-foreground">Result</span>
      {VERDICTS.map((v) => {
        const on = r.verdict === v.value
        if (!canEdit && !on) return null
        return (
          <button
            key={v.value}
            type="button"
            disabled={!canEdit || save.isPending}
            aria-pressed={on}
            onClick={() => send(on ? null : v.value, on ? undefined : 'Result saved')}
            className={cn('h-7 rounded-full px-3 text-xs font-medium ring-1 transition-colors', on ? v.cls : 'bg-card text-muted-foreground ring-border hover:bg-accent')}
          >
            {v.label}
          </button>
        )
      })}
      {canEdit ? (
        <form
          className="flex min-w-48 flex-1 items-center gap-1.5"
          onSubmit={(e) => {
            e.preventDefault()
            send(r.verdict, 'Note saved')
          }}
        >
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Note" className="h-8" aria-label="Note" />
          {note !== r.note && (
            <Button type="submit" size="sm" variant="outline" disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} Save
            </Button>
          )}
        </form>
      ) : (
        r.note && <span className="text-sm text-muted-foreground">{r.note}</span>
      )}
    </div>
  )
}
