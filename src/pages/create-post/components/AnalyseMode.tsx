import { useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import type { AnalysePart, PlannedFormat, PostAssistResult } from '@/lib/api'
import { aiLeft, leftText } from '@/lib/ai-left'
import { cn } from '@/lib/utils'
import { useParts } from '../hooks/useParts'
import type { Draft, Visual } from '../types'
import { useAnalysePost, useGetPostAssistStatus } from '@/pages/create-post/queries'
import { AiThinking } from '@/components/AiThinking'
import { AnalyseResult } from './AnalyseResult'

/**
 * Analyse: one AI review of the draft's parts (text, visual, posting time, poll). The parent keys this by page,
 * so switching pages clears the result.
 */
export function AnalyseMode({
  accountId,
  draft,
  visual,
  onUseText,
  onUsePoll,
  getAttachment,
}: {
  accountId: number
  draft: Draft
  visual: Visual
  onUseText: (text: string) => void
  onUsePoll: (question: string, options: string[]) => void
  getAttachment: (force?: boolean) => Promise<File | null>
}) {
  const auth = useAuth()
  const parts = useParts(draft, visual)
  const [picked, setPicked] = useState<AnalysePart[]>(['text', 'visual', 'timing', 'poll'])
  const chosen = picked.filter((f) => parts.some((o) => o.value === f))
  const toggle = (f: AnalysePart) => setPicked((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))
  const [analysed, setAnalysed] = useState<{ result: PostAssistResult; caption: string; format: PlannedFormat } | null>(null)
  const status = useGetPostAssistStatus(accountId)
  const run = useAnalysePost(accountId)

  const s = status.data
  const quota = s ? aiLeft(s.daily_limit, s.runs_today, s.service_left) : null
  const left = quota?.left ?? null
  const hasText = !!draft.caption.trim()
  const ready = !!s?.configured && auth.can('admin') && left !== 0
  const canRun = ready && hasText && chosen.length > 0 && !run.isPending
  const stale = !!analysed && analysed.caption !== draft.caption
  const note = !s?.configured
    ? null
    : !auth.can('admin')
      ? 'Only admins can use AI analysis.'
      : quota && quota.left === 0
        ? leftText(quota, 'analysis', 'analyses')
        : !hasText
          ? ['Write the post text first', quota && leftText(quota, 'analysis', 'analyses')].filter(Boolean).join(' · ')
          : quota
            ? leftText(quota, 'analysis', 'analyses')
            : null

  const analyse = () =>
    run.mutate(
      {
        body: {
          account_id: accountId,
          format: draft.format,
          caption: draft.caption,
          topic: draft.topic.trim() || null,
          industry: draft.industry.trim() || null,
          goal: draft.goal,
          focus: chosen,
          scheduled_at: draft.scheduledAt ?? null,
          details: draft.details ?? {},
          media_attached: !!visual,
        },
        getAttachment: async () => (chosen.includes('visual') ? await getAttachment(true) : null),
      },
      {
        onSuccess: (r) => setAnalysed({ result: r.result, caption: draft.caption, format: draft.format }),
        onError: (e) => toast.error(e.message),
      },
    )

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {!analysed && !run.isPending && <p className="text-sm font-medium">What should the AI review?</p>}
        <div className="flex flex-wrap items-center gap-2">
          {parts.map((o) => {
            const on = chosen.includes(o.value)
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                title={o.detail}
                onClick={() => toggle(o.value)}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 transition-colors',
                  on ? 'bg-primary/10 text-primary ring-primary/30' : 'text-muted-foreground ring-border hover:bg-muted hover:text-foreground',
                )}
              >
                <o.icon className="size-3.5" />
                {o.label}
              </button>
            )
          })}
          <Button size="sm" className="ml-auto" onClick={analyse} disabled={!canRun}>
            {analysed ? <RefreshCw /> : <Sparkles />} {analysed ? 'Analyse again' : 'Analyse'}
          </Button>
        </div>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </div>

      {run.isPending ? (
        <AiThinking label="Reviewing your post. This can take a minute or two." />
      ) : (
        analysed && (
          <>
            {stale && (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                The text has changed since this review.
                <button type="button" onClick={analyse} disabled={!canRun} className="font-medium whitespace-nowrap text-foreground hover:underline disabled:opacity-50">
                  Analyse again
                </button>
              </p>
            )}
            <AnalyseResult result={analysed.result} format={analysed.format} onUseText={onUseText} onUsePoll={onUsePoll} />
          </>
        )
      )}
    </div>
  )
}
