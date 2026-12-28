import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowDownRight, ArrowUpRight, CheckCircle2, CircleAlert, Copy, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import type { Idea, PostGoal, Suggestion } from '@/lib/api'
import { cn } from '@/lib/utils'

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

export function IdeaDetails({ idea }: { idea: Idea }) {
  const auth = useAuth()
  const navigate = useNavigate()
  // Opens Create post with the draft filled in; nothing is saved until the team saves or posts it there
  const openInEditor = () =>
    navigate(`/create?${new URLSearchParams({ from: 'suggestions', topic: idea.title.slice(0, 200) })}`, {
      state: { caption: idea.draft_caption, goal: IDEA_GOAL[idea.type] ?? 'engagement' },
    })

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
                <Button size="xs" onClick={openInEditor}>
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

/** Leads isn't a post goal: lead and sales ideas count as Sales */
const IDEA_GOAL: Partial<Record<Idea['type'], PostGoal>> = { leads: 'sales', sales: 'sales', brand: 'brand' }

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
