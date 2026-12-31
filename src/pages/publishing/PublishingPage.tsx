import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState, PageHeader, SimpleSelect } from '@/components/common'
import { useAccount } from '@/context/account'
import { PLANNED_FORMATS, type PlannedFormat } from '@/lib/api'
import { needsAction, PLANNED_FORMAT_LABELS } from '@/lib/publishing'
import { PlannedCard } from './components/PlannedCard'
import { STATUS_FILTERS } from './constants'
import { useGetPlannedPosts } from '@/pages/publishing/queries'

export function PublishingPage() {
  const { account } = useAccount()
  const { data: planned, isLoading } = useGetPlannedPosts(account?.id)
  const [params, setParams] = useSearchParams()
  const formatParam = params.get('format') ?? params.get('tab')
  const tab: PlannedFormat | 'all' = (PLANNED_FORMATS as readonly string[]).includes(formatParam ?? '') ? (formatParam as PlannedFormat) : 'all'
  const statusParam = params.get('status') ?? 'all'
  const status = STATUS_FILTERS.some((f) => f.value === statusParam) ? statusParam : 'all'
  const setFilter = (key: 'format' | 'status', v: string) =>
    setParams((p) => { p.delete('tab'); if (v === 'all') p.delete(key); else p.set(key, v); return p }, { replace: true })
  const all = planned ?? []
  const inStatus = all.filter(STATUS_FILTERS.find((f) => f.value === status)!.test)
  const shown = inStatus.filter((p) => tab === 'all' || p.format === tab)
  // Posted: newest first
  if (status === 'published') shown.sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
  const waitingIn = (f: PlannedFormat | 'all') => all.filter((p) => (f === 'all' || p.format === f) && needsAction(p)).length
  const navigate = useNavigate()
  useEffect(() => {
    const at = params.get('new_at')
    if (at) navigate(`/create?new_at=${encodeURIComponent(at)}`, { replace: true })
  }, [params, navigate])

  if (!account) return null

  return (
    <div className="mx-auto max-w-page space-y-4">
      <PageHeader eyebrow="Content"
        title="Publishing"
        description="Approve posts to go out at their planned time or now, or post them by hand and mark them as posted."
      />

      <div className="flex flex-wrap items-center gap-3">
        <SimpleSelect
          label="Format"
          value={tab}
          onChange={(v) => setFilter('format', v)}
          options={[
            { value: 'all', label: 'All', count: inStatus.length },
            ...PLANNED_FORMATS.map((f) => ({
              value: f,
              label: PLANNED_FORMAT_LABELS[f],
              count: inStatus.filter((p) => p.format === f).length,
              countInList: false,
              dot: waitingIn(f) > 0,
              dotLabel: `${waitingIn(f)} waiting for someone`,
            })),
          ]}
        />
        <SimpleSelect
          label="Status"
          value={status}
          onChange={(v) => setFilter('status', v)}
          options={STATUS_FILTERS.map((f) => ({ value: f.value, label: f.label }))}
        />
        {waitingIn(tab) > 0 && status !== 'action' && (
          <button
            type="button"
            onClick={() => setFilter('status', 'action')}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <span className="size-2 rounded-full bg-bad" aria-hidden />
            {waitingIn(tab)} need{waitingIn(tab) === 1 ? 's' : ''} action
          </button>
        )}
        {(tab !== 'all' || status !== 'all') && (
          <button
            type="button"
            onClick={() => setParams((p) => { p.delete('tab'); p.delete('format'); p.delete('status'); return p }, { replace: true })}
            className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Clear
          </button>
        )}
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
          {shown.length} post{shown.length === 1 ? '' : 's'}
        </span>
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : !shown.length ? (
        <EmptyState>
          {tab !== 'all' || status !== 'all'
            ? 'No posts match these filters.'
            : 'Nothing waiting to post. Create a post or plan one from the Calendar.'}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {shown.map((p) => (
            <PlannedCard key={p.id} p={p} accountId={account.id} accountName={account.name} showFormat={tab === 'all'} onEdit={() => navigate(`/create/${p.id}`)} />
          ))}
        </div>
      )}

    </div>
  )
}
