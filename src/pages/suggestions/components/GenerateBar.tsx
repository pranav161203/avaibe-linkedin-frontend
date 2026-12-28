import { useCallback, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { CircleAlert, Wand2 } from 'lucide-react'
import { AiMark, AiThinking } from '@/components/AiThinking'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/auth'
import { useTz } from '@/context/timezone'
import { aiLeft, leftText } from '@/lib/ai-left'
import type { IdeasState } from '@/lib/api'
import { cn } from '@/lib/utils'
import { useGenerateIdeas } from '@/pages/suggestions/queries'
import { useRunFinished } from '../hooks/useRunFinished'

export function GenerateBar({ accountId, state }: { accountId: number; state: IdeasState | undefined }) {
  const auth = useAuth()
  const tz = useTz()
  const generate = useGenerateIdeas(accountId)
  const [focus, setFocus] = useState('')
  const [readMore, setReadMore] = useState(false)
  const ideasReady = useCallback(() => {
    const n = state?.latest?.result?.ideas.length ?? 0
    return `${n} new ${n === 1 ? 'idea' : 'ideas'} added to your suggestions`
  }, [state])
  useRunFinished(state, ideasReady)
  if (!state) return null

  if (!state.configured)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <AiMark /> AI ideas need the AI service (
        <Link to="/settings?tab=ai" className="underline underline-offset-2">
          Settings → AI
        </Link>
        ).
      </p>
    )

  const latest = state.latest
  const quota = aiLeft(state.daily_limit, state.runs_today, state.service_left)
  const left = quota.left
  const busy = generate.isPending || state.running
  const situation = latest?.result?.situation
  const submit = (e: FormEvent) => {
    e.preventDefault()
    generate.mutate(focus.trim() || null, { onError: (err) => toast.error(err.message) })
  }

  return (
    <section className="space-y-3 rounded-xl bg-card p-4">
      {busy ? (
        <AiThinking label="Writing ideas from your page's numbers. This takes a few minutes; you can leave this page." />
      ) : (
        auth.can('admin') && (
          <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              maxLength={300}
              placeholder="Focus (optional), e.g. a role, region or service"
              aria-label="Focus"
              className="h-9 flex-1"
            />
            <Button type="submit" disabled={left === 0} className="shrink-0">
              <Wand2 /> {latest ? 'New ideas' : 'Generate ideas'}
            </Button>
          </form>
        )
      )}

      {state.error && !busy && (
        <p className="flex items-start gap-1.5 text-sm text-bad-fg">
          <CircleAlert className="mt-0.5 size-4 shrink-0" /> {state.error}
        </p>
      )}

      {situation && (
        <div className="flex gap-3 border-t border-border/60 pt-3">
          <AiMark />
          <p className="min-w-0 text-sm">
            <span className={cn(!readMore && 'line-clamp-2')}>{situation}</span>
            <button type="button" onClick={() => setReadMore((v) => !v)} className="text-xs font-medium text-muted-foreground underline-offset-2 hover:underline">
              {readMore ? 'Less' : 'More'}
            </button>
          </p>
        </div>
      )}

      {(latest || auth.can('admin')) && (
        <p className="text-xs text-muted-foreground">
          {latest && (
            <>
              Ideas from {tz.dual(latest.created_at)}
              {latest.focus && <> · focus: {latest.focus}</>}
              {latest.created_by && <> · {latest.created_by}</>}
            </>
          )}
          {auth.can('admin') && (
            <>
              {latest && ' · '}
              {leftText(quota, 'run', 'runs')}
            </>
          )}
        </p>
      )}
    </section>
  )
}
