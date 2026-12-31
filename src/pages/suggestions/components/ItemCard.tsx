import { AI_TIP } from '@/lib/format'
import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { Newspaper, PenLine, Sparkles, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Expand, ExpandArrow } from '@/components/Expand'
import { useAuth } from '@/context/auth'
import { useTz } from '@/context/timezone'
import { AREAS, type Item } from '@/hooks/suggestion-items'
import { fmtNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { RuleDetails, IdeaDetails } from './ItemDetails'
import { SimilarList } from './SimilarPosts'
import { PRIORITY, IDEA_TYPE, STATUS_LABEL } from '../constants'
import { SimilarCtx } from '../context/similar'
import { DecisionButtons } from './DecisionButtons'
import { useOpenIdea } from '../hooks/useOpenIdea'

const AREA_TAG: Partial<Record<Item['area'], string>> = { content: 'Content', strategy: 'Posting', brand: 'Brand', leads: 'Leads', sales: 'Leads' }

export function ItemCard({ item, accountId, highlight, muted, showArea }: { item: Item; accountId: number; highlight?: boolean; muted?: boolean; showArea?: boolean }) {
  const [open, setOpen] = useState(false)
  const tz = useTz()
  const status = item.decision?.status
  const estimate = item.idea?.idea.confidence_pct ?? null
  const progress = item.rule?.progress
  const similarAll = useContext(SimilarCtx)
  const similar = similarAll?.results[item.key]
  const auth = useAuth()
  const openIdea = useOpenIdea()
  const draft = item.idea?.idea.draft_caption ? item.idea.idea : null
  // The app can't see these done: page set-up happens on LinkedIn, and an idea without a draft isn't a post
  const manual = item.rule ? item.rule.category === 'page' && item.rule.id !== 'page:active' : !draft

  return (
    <Card className={cn('relative gap-0 overflow-hidden p-0', muted && 'opacity-75')}>
      {highlight && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brand-gradient" />}
      <div className="flex flex-wrap items-start gap-3 p-3.5 pl-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 basis-48 items-start gap-2 text-left"
        >
          <ExpandArrow open={open} className="mt-0.5" />
          <span className="min-w-0">
            <span className="block leading-snug font-medium">{item.title}</span>
            <span className={cn('mt-0.5 block text-sm text-muted-foreground', !open && 'line-clamp-1')}>{item.summary}</span>
            {!!item.idea?.fits.length && (
              <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {item.idea.fits.map((f) => (
                  <span key={f.label} className="inline-flex items-center gap-1" title={`${f.posts} posts like this reached ${Math.round(f.lift * 100)}% more than your typical post`}>
                    <TrendingUp className="size-3.5 text-good-fg" />
                    <span className="text-foreground">{f.label}</span>
                    <span className="font-medium text-good-fg tabular-nums">+{Math.round(f.lift * 100)}%</span>
                  </span>
                ))}
              </span>
            )}
            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {showArea && AREA_TAG[item.area] && (
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                  {(() => {
                    const Icon = AREAS.find((x) => x.id === (item.area === 'sales' ? 'leads' : item.area))!.icon
                    return <Icon className="size-3.5 text-muted-foreground" />
                  })()}
                  {AREA_TAG[item.area]}
                </span>
              )}
              {item.rule ? (
                <>
                  <Badge variant="outline" className={PRIORITY[item.rule.priority].cls}>
                    {PRIORITY[item.rule.priority].label}
                  </Badge>
                  {(item.rule.category === 'page' || item.rule.category === 'lead') && (
                    <Badge variant="secondary">{item.rule.category === 'page' ? 'Page setup' : 'Leads log'}</Badge>
                  )}
                </>
              ) : (
                <>
                  <Badge variant="outline">{IDEA_TYPE[item.idea!.idea.type]}</Badge>
                  {!!item.idea!.idea.sources?.length && (
                    <Badge variant="outline" title={item.idea!.idea.sources.map((s) => s.title).join('\n')}>
                      <Newspaper className="size-3" /> In the news
                    </Badge>
                  )}
                  <Badge variant="outline" className="border-primary/30 text-brand-fg">
                    <Sparkles className="size-3" /> AI
                  </Badge>
                  <Badge variant="outline" className="capitalize">Effort: {item.idea!.idea.effort}</Badge>
                </>
              )}
              {estimate != null && (
                <Badge variant="outline" className="cursor-help tabular-nums" title={AI_TIP}>
                  Estimated: {estimate}%
                </Badge>
              )}
              {status && (
                <Badge variant="secondary">
                  {item.decision?.decided_by === null && status === 'implemented' ? 'Done (seen by the app)' : STATUS_LABEL[status]}
                  {status === 'later' && item.decision?.until && <> · until {tz.dateTime(item.decision.until).split(',')[0]}</>}
                </Badge>
              )}
            </span>
          </span>
        </button>

        <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5">
          {item.rule?.action && (
            <Link to={item.rule.action.to} className={buttonVariants({ size: 'sm', variant: item.area === 'data' ? 'default' : 'outline' })}>
              {item.rule.action.label}
            </Link>
          )}
          {draft && auth.can('admin') && !open && ( // open, the draft below has its own Open in Create post
            <Button size="sm" onClick={() => openIdea(draft, item.key, item.idea!.start)}>
              <PenLine /> Create post
            </Button>
          )}
          <DecisionButtons accountId={accountId} k={item.key} title={item.title} area={item.area} status={status} manual={manual} />
        </div>

        {progress && progress.total > 0 && (
          <div className="basis-full pl-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="h-1.5 max-w-60 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${Math.min(100, (progress.done / progress.total) * 100)}%` }} />
              </div>
              <span className="tabular-nums">
                {fmtNumber(progress.done)} of {fmtNumber(progress.total)} {progress.label}
              </span>
            </div>
          </div>
        )}
      </div>

      <Expand open={open}>
        <div className="border-t border-border/60 px-4 pt-3 pb-4 pl-10">
          {item.rule ? <RuleDetails s={item.rule} /> : <IdeaDetails idea={item.idea!.idea} k={item.key} start={item.idea!.start} />}
          {similar && (
            <div className="mt-3">
              <SimilarList s={similar} />
            </div>
          )}
          {item.decision?.decided_by && (
            <p className="mt-3 text-xs text-muted-foreground">
              {STATUS_LABEL[item.decision.status]} · by {item.decision.decided_by}
            </p>
          )}
        </div>
      </Expand>
    </Card>
  )
}
