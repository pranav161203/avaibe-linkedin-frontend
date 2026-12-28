import { useState } from 'react'
import { format, formatDistanceToNowStrict, parseISO } from 'date-fns'
import { Activity, CheckCircle2, CircleAlert, Receipt, Sparkles } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Section } from '@/components/common'
import { useAccount } from '@/context/account'
import { useAuth } from '@/context/auth'
import { useTz } from '@/context/timezone'
import type { AiStatus, AiUsage } from '@/lib/api'
import { fmtNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useGetAiStatus } from '@/pages/settings/queries'

/** From this share of a daily limit on, the status says it is getting close */
const CLOSE = 0.8

/** AIRun kinds as the screens name them (Compare counts as an analysis) */
const FEATURE: Record<string, string> = {
  post_chat: 'Chat',
  post_assist: 'Analyse and Compare',
  ideas: 'Ideas',
  trends: 'Trends',
  competitors: 'Competitors',
}
const featureName = (kind: string) => FEATURE[kind] ?? kind

/** Settings → AI: which AI service the server uses, what's left today (for the whole app and for this page), and the
 * company's usage by feature and by day (owner only). */
export function AiTab() {
  const { account } = useAccount()
  const { data, isLoading } = useGetAiStatus(account?.id)
  const { isOwner } = useAuth()
  if (isLoading || !data) return <Skeleton className="h-48" />
  const u = data.usage
  const openrouter = data.provider === 'openrouter'
  return (
    <div className="space-y-4">
      <Section
        icon={Sparkles}
        title="AI service"
        description="Generates ideas, trends, post reviews and chat answers. The API key is stored on the server and is never displayed."
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <dt className="text-xs text-muted-foreground">Service</dt>
            <dd className="mt-1">{data.provider_label}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Status</dt>
            <dd className="mt-1">
              {data.configured ? (
                <span className="inline-flex items-center gap-1.5 text-good-fg">
                  <CheckCircle2 className="size-4" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-serious-fg">
                  <CircleAlert className="size-4" /> Not connected
                </span>
              )}
            </dd>
          </div>
          {data.key_hint && (
            <div>
              <dt className="text-xs text-muted-foreground">API key</dt>
              <dd className="mt-1 font-mono text-xs">{data.key_hint}</dd>
            </div>
          )}
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Model</dt>
            <dd className="mt-1 font-mono text-xs break-words">{data.model || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Research</dt>
            <dd className="mt-1">{data.web_search ? 'Web search' : 'News sources'}</dd>
          </div>
        </dl>
        {!data.configured && !isOwner && (
          <div className="mt-4 rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">Contact the platform owner to set up the AI service.</div>
        )}
        {!data.configured && isOwner && (
          <div className="mt-4 rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            {openrouter ? (
              <>
                Add <code>AI_API_KEY=…</code> and <code>AI_MODEL=…</code> to <code>server/.env</code> and restart the server.
              </>
            ) : (
              <>
                Add <code>ANTHROPIC_API_KEY=…</code> to <code>server/.env</code> and restart the server.
              </>
            )}{' '}
            Do not share the key in messages or documents.
          </div>
        )}
      </Section>

      {data.configured && <Today data={data} page={account?.name} />}

      {u && <Month usage={u} openrouter={openrouter} />}
    </div>
  )
}

/** Requests today against the AI service's daily allowance (shared by the whole app), and this page's limits */
function Today({ data, page }: { data: AiStatus; page?: string }) {
  const tz = useTz()
  const { service } = data.today
  const resets = tz.time(service.resets_at)
  const share = service.limit ? Math.min(1, service.used / service.limit) : 0
  const status = !service.limit
    ? null
    : service.left === 0
      ? { bad: true, text: `Used up for today. Starts again at ${resets}.` }
      : share >= CLOSE
        ? { bad: true, text: 'Getting close to the daily limit.' }
        : { bad: false, text: 'Well within the daily limit.' }
  const last = data.usage?.last_run

  return (
    <Section
      icon={Activity}
      title="AI requests today"
      description={
        service.limit
          ? `Shared by everyone using the app. The AI service doesn't report what's left, so the app counts. The count starts again at ${resets}.`
          : 'Counted by the app. The AI service sets no daily limit.'
      }
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm">
          <span className="text-2xl font-semibold tabular-nums">{fmtNumber(service.used)}</span>
          <span className="text-muted-foreground">{service.limit ? ` of ${fmtNumber(service.limit)} requests today` : ' requests today'}</span>
        </p>
        {status && (
          <p className={cn('inline-flex items-center gap-1.5 text-sm', status.bad ? 'text-warn-fg' : 'text-good-fg')}>
            {status.bad ? <CircleAlert className="size-4" /> : <CheckCircle2 className="size-4" />} {status.text}
          </p>
        )}
      </div>
      {service.limit && (
        <Bar used={service.used} limit={service.limit} bad={!!status?.bad} label="AI requests today" className="mt-3 h-2" />
      )}
      {last && (
        <p className="mt-2 text-xs text-muted-foreground">
          Last run {formatDistanceToNowStrict(parseISO(last.at))} ago: {featureName(last.kind)} on {last.page}
          {last.ok ? '.' : `, failed${last.error ? `: ${last.error}` : '.'}`}
        </p>
      )}

      {data.today.page && (
        <div className="mt-6">
          <p className="text-xs font-medium">{page ? `${page}, last 24 hours` : 'This page, last 24 hours'}</p>
          <ul className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {data.today.page.map((f) => (
              <li key={f.kind}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span>{featureName(f.kind)}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {f.used} of {f.limit}
                  </span>
                </div>
                <Bar used={f.used} limit={f.limit} bad={f.used >= f.limit * CLOSE} label={`${featureName(f.kind)} runs today`} className="mt-1.5 h-1.5" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.usage && <Days days={data.usage.days} />}
    </Section>
  )
}

function Bar({ used, limit, bad, label, className }: { used: number; limit: number; bad: boolean; label: string; className?: string }) {
  const share = Math.min(1, used / limit)
  return (
    <div className={cn('overflow-hidden rounded-full bg-muted', className)} role="progressbar" aria-valuenow={used} aria-valuemax={limit} aria-label={label}>
      <div className={cn('h-full rounded-full', bad ? 'bg-warn' : 'bg-primary')} style={{ width: `${Math.max(share * 100, used ? 1 : 0)}%` }} />
    </div>
  )
}

function Days({ days }: { days: AiUsage['days'] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...days.map((d) => d.runs))
  const shown = hover != null ? days[hover] : null
  return (
    <div className="mt-6">
      <p className="text-xs font-medium">Last 30 days</p>
      <div className="mt-2 flex h-20 items-end gap-1" role="img" aria-label="AI runs per day for the last 30 days">
        {days.map((d, i) => (
          <div key={d.date} className="flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div
              className={cn('w-full rounded-t-[4px] bg-primary transition-opacity', hover != null && hover !== i && 'opacity-50')}
              style={{ height: d.runs ? `${(d.runs / max) * 100}%` : 2, ...(d.runs ? {} : { background: 'var(--border)' }) }}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 h-4 text-xs text-muted-foreground">
        {shown
          ? `${format(parseISO(shown.date), 'EEE d MMM')}: ${fmtNumber(shown.runs)} ${shown.runs === 1 ? 'run' : 'runs'}${shown.failed ? `, ${shown.failed} failed` : ''}`
          : 'Hover over a day to see its runs'}
      </p>
    </div>
  )
}

/** This month's runs, tokens and cost, in total and by feature (owner only) */
function Month({ usage: u, openrouter }: { usage: AiUsage; openrouter: boolean }) {
  return (
    <Section
      icon={Receipt}
      title="Usage this month"
      description={`Since ${format(parseISO(u.month_start_local), 'd MMM')}. ${openrouter ? 'Cost as reported by OpenRouter.' : 'Cost is estimated from token counts and list prices.'}`}
    >
      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Runs</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">{fmtNumber(u.runs)}</dd>
          {u.failed_runs > 0 && <dd className="text-xs text-muted-foreground">{u.failed_runs} failed, not billed</dd>}
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Input tokens</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">{fmtNumber(u.input_tokens)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Output tokens</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">{fmtNumber(u.output_tokens)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Cost</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">US${u.estimated_cost_usd.toFixed(2)}</dd>
        </div>
      </dl>

      {u.by_feature.length > 0 && (
        <div className="mt-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="pb-2 font-medium">Feature</th>
                <th className="pb-2 text-right font-medium">Runs</th>
                <th className="pb-2 text-right font-medium">Failed</th>
                <th className="hidden pb-2 text-right font-medium sm:table-cell">Input tokens</th>
                <th className="hidden pb-2 text-right font-medium sm:table-cell">Output tokens</th>
                <th className="pb-2 text-right font-medium">Cost</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {u.by_feature.map((f) => (
                <tr key={f.kind} className="border-t border-border/60">
                  <td className="py-2">{featureName(f.kind)}</td>
                  <td className="py-2 text-right">{fmtNumber(f.runs)}</td>
                  <td className="py-2 text-right text-muted-foreground">{f.failed || '–'}</td>
                  <td className="hidden py-2 text-right sm:table-cell">{fmtNumber(f.input_tokens)}</td>
                  <td className="hidden py-2 text-right sm:table-cell">{fmtNumber(f.output_tokens)}</td>
                  <td className="py-2 text-right">US${f.cost_usd.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  )
}
