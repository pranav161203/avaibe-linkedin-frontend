import { Link } from 'react-router-dom'
import { Check, CircleAlert, Sparkles } from 'lucide-react'
import { AiMark, AiThinking } from '@/components/AiThinking'
import { Button } from '@/components/ui/button'
import type { CompareExplanation } from '@/lib/api'
import { AI_TIP } from '@/lib/format'

export function AiWhy({
  result,
  busy,
  error,
  configured,
  canRun,
  leftNote,
  onRun,
}: {
  result?: CompareExplanation
  busy: boolean
  error?: string | null
  configured: boolean
  canRun: boolean
  /** What's left today, shown under the button */
  leftNote?: string | null
  onRun: () => void
}) {
  const estimates = !!result?.reasons.some((r) => r.confidence_pct != null)
  return (
    <section className="rounded-[1.8rem] bg-card p-6">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <AiMark /> Ask AI why
      </h3>

      {busy ? (
        <AiThinking label="Reading the posts. This can take a minute or two." />
      ) : !configured ? (
        <p className="text-sm text-muted-foreground">
          Needs the AI service (
          <Link to="/settings?tab=ai" className="underline underline-offset-2">
            Settings → AI
          </Link>
          ).
        </p>
      ) : !result ? (
        <>
          <p className="text-sm text-muted-foreground">The AI reads the full posts (hooks, wording, timing) and explains the difference.</p>
          {canRun && (
            <Button size="sm" className="mt-3" onClick={onRun}>
              <Sparkles /> Ask AI why
            </Button>
          )}
          {leftNote && <p className="mt-2 text-xs text-muted-foreground">{leftNote}</p>}
        </>
      ) : (
        <div className="space-y-4 text-sm">
          <p>{result.summary}</p>

          {result.reasons.length > 0 && (
            <div>
              <div className="text-xs font-medium text-muted-foreground">Likely reasons</div>
              <ol className="mt-1.5 space-y-2">
                {result.reasons.map((r, i) => (
                  <li key={r.reason} className="flex gap-2">
                    <span className="mt-px w-4 shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">{i + 1}.</span>
                    <span className="min-w-0">
                      {r.reason}
                      {r.confidence_pct != null && (
                        <span title={AI_TIP} className="ml-1.5 cursor-help rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap tabular-nums">
                          {r.confidence_pct}%
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {result.try_next.length > 0 && (
            <div>
              <div className="text-xs font-medium text-muted-foreground">Try next</div>
              <ul className="mt-1.5 space-y-1.5">
                {result.try_next.map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-good-fg" />
                    <span className="min-w-0">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(result.caveats.length > 0 || estimates) && (
            <p className="text-xs text-muted-foreground">
              {result.caveats.join(' ')}
              {estimates && <> Percentages are the AI’s own estimates, not measurements.</>}
            </p>
          )}
          {canRun && (
            <Button size="xs" variant="ghost" className="-ml-2 text-muted-foreground" onClick={onRun}>
              Ask again
            </Button>
          )}
          {leftNote && <p className="text-xs text-muted-foreground">{leftNote}</p>}
        </div>
      )}

      {error && !busy && (
        <p className="mt-3 flex items-start gap-1.5 text-sm text-bad-fg">
          <CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}
    </section>
  )
}
