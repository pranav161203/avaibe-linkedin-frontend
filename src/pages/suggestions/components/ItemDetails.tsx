import { toast } from 'sonner'
import { ArrowDownRight, ArrowUpRight, CheckCircle2, CircleAlert, Copy, ExternalLink, Newspaper, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import type { Idea, Suggestion } from '@/lib/api'
import type { IdeaStart } from '@/hooks/suggestion-items'
import { cn } from '@/lib/utils'
import { useOpenIdea } from '../hooks/useOpenIdea'

export function RuleDetails({ s }: { s: Suggestion }) {
  return (
    <div className="space-y-4">
      <Facts rows={[['When', s.when], ['Audience', s.who]]} />
      <Why items={s.why} />
      <BoostRisk boost={s.boost} risk={s.risk} />
      <Footer confidence={s.confidence.reason} measure={s.measure} />
    </div>
  )
}

export function IdeaDetails({ idea, k, start }: { idea: Idea; k: string; start: IdeaStart }) {
  const auth = useAuth()
  const openIdea = useOpenIdea()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(idea.draft_caption ?? '')
      toast.success('Caption copied')
    } catch {
      toast.error('Copy failed. Select the text manually.')
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm">{idea.what}</p>
      <Facts rows={[['When', idea.when], ['Audience', idea.who], ['What is new', idea.novelty]]} />
      {!!idea.sources?.length && (
        <div>
          <div className={cn(LABEL, 'flex items-center gap-1')}>
            <Newspaper className="size-3.5" /> In the news
          </div>
          <ul className="mt-1 space-y-0.5 text-sm">
            {idea.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                  {s.title} <ExternalLink className="size-3 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Why items={idea.why} />
      <BoostRisk boost={idea.boost} risk={idea.risk} />
      {idea.draft_caption && (
        <div className="rounded-xl bg-muted/40 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">Draft post · review before use</span>
            <div className="flex flex-wrap gap-1">
              <Button size="xs" variant="ghost" onClick={copy}>
                <Copy /> Copy
              </Button>
              {auth.can('admin') && (
                <Button size="xs" onClick={() => openIdea(idea, k, start)}>
                  <PenLine /> Open in Create post
                </Button>
              )}
            </div>
          </div>
          <p className="text-sm break-words whitespace-pre-line">{idea.draft_caption}</p>
        </div>
      )}
      <Footer confidence={idea.confidence_reason} measure={idea.measure} />
    </div>
  )
}

const LABEL = 'text-xs font-medium text-muted-foreground'

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className={LABEL}>{label}</dt>
          <dd className="mt-0.5 text-sm">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Why({ items }: { items: string[] }) {
  if (items.length === 0) return null
  return (
    <div>
      <div className={LABEL}>Evidence</div>
      <ul className="mt-1.5 space-y-1.5 text-sm">
        {items.map((w, i) => {
          const assumption = /^assumption:/i.test(w.trim())
          return (
            <li key={i} className="flex gap-2">
              {assumption ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-serious-fg" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good-fg" />}
              <span className={cn('min-w-0', assumption && 'text-muted-foreground italic')}>{w}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function BoostRisk({ boost, risk }: { boost: string; risk: string }) {
  return (
    <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      <div>
        <div className={cn(LABEL, 'flex items-center gap-1')}>
          <ArrowUpRight className="size-3.5 text-good-fg" /> Upside
        </div>
        <p className="mt-0.5 text-sm">{boost}</p>
      </div>
      <div>
        <div className={cn(LABEL, 'flex items-center gap-1')}>
          <ArrowDownRight className="size-3.5 text-serious-fg" /> Risk
        </div>
        <p className="mt-0.5 text-sm">{risk}</p>
      </div>
    </div>
  )
}

function Footer({ confidence, measure }: { confidence: string; measure: { metric: string; period: string; target: string } }) {
  // Older AI runs can hold scraps like "}, {": show only parts with words in them
  const words = (t: string) => /[a-z0-9]/i.test(t)
  const target = words(measure.target) ? `target: ${measure.target}` : ''
  const how = [measure.metric, measure.period, target].filter(words).join(' · ')
  return (
    <div className="grid gap-1 border-t border-border/60 pt-2 text-xs text-muted-foreground sm:grid-cols-2 sm:gap-6">
      <div>
        <span className="font-medium text-foreground">Confidence: </span>
        {confidence}
      </div>
      {how && (
        <div>
          <span className="font-medium text-foreground">How to measure: </span>
          {how}
        </div>
      )}
    </div>
  )
}
