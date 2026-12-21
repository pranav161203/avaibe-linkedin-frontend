import { CheckCircle2, CircleAlert, Receipt, Sparkles } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Section } from '@/components/common'
import { fmtNumber } from '@/lib/format'
import { useGetAiStatus } from '@/pages/settings/queries'
import { useAuth } from '@/context/auth'

/** Settings → AI: which AI service the server uses, whether it is set up, and this month's usage (owner only). */
export function AiTab() {
  const { data, isLoading } = useGetAiStatus()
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
            <dd className="mt-1 truncate font-mono text-xs" title={data.model}>
              {data.model || '—'}
            </dd>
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

      {u && (
        <Section
          icon={Receipt}
          title="Usage this month"
          description={`Since ${u.month_start_local}. ${openrouter ? 'Cost as reported by OpenRouter.' : 'Cost is estimated from token counts and list prices.'}`}
        >
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">Runs</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">{u.runs}</dd>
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
        </Section>
      )}
    </div>
  )
}
