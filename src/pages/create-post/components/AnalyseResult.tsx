import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock, Check, Clock, ImagePlus, Lightbulb, TriangleAlert, Type } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTz, zoneCity } from '@/context/timezone'
import type { PlannedFormat, PostAssistResult } from '@/lib/api'
import { FIX_ICON, FORMAT_ICON, VISUAL_LABEL } from '../constants'
import { SlidePromptsView, VisualPromptView } from './MediaPrompt'
import { TextCard } from './TextCard'

/** One part of the review: a small heading, then its content. Parts are separated by thin lines, not boxes. */
function Section({ icon: Icon, title, action, children }: { icon: typeof Type; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-3 pt-5 first:pt-0">
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-primary" />
        <h3 className="text-sm font-semibold">{title}</h3>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
    </section>
  )
}

/** Short notes as a quiet list */
function Notes({ items, checks }: { items: string[]; checks?: boolean }) {
  if (!items.length) return null
  return (
    <ul className="space-y-1.5 text-sm text-muted-foreground">
      {items.map((t) => (
        <li key={t} className="flex gap-2">
          {checks ? <Check className="mt-0.5 size-3.5 shrink-0 text-primary" /> : <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/60" />}
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

/** The AI's review of a draft: real risks first (the only warning), then each part that was reviewed, then optional tips
 * shown as a plain part, not a warning. Runs saved before tips existed have none. */
export function AnalyseResult({
  result: r,
  format,
  onUseText,
  onUsePoll,
}: {
  result: PostAssistResult
  format: PlannedFormat
  onUseText: (text: string) => void
  onUsePoll: (question: string, options: string[]) => void
}) {
  const tz = useTz()
  return (
    <div className="space-y-5">
      {r.cautions.length > 0 && (
        <div className="flex gap-2.5 rounded-xl bg-warn/10 px-4 py-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" />
          <div className="space-y-1">
            <p className="font-medium">Check before posting</p>
            {r.cautions.map((c) => (
              <p key={c} className="text-muted-foreground">
                {c}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="divide-y divide-border/70 [&>section]:pb-5 [&>section:last-child]:pb-0">
        {r.text && (
          <Section icon={Type} title="Improved text">
            <TextCard label="Suggested version" text={r.text.improved_text} onUse={onUseText} />
            <Notes items={r.text.what_changed} checks />
            {r.text.quick_fixes.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {r.text.quick_fixes.map((f) => {
                  const Icon = FIX_ICON[f.kind]
                  return (
                    <button
                      key={f.kind}
                      type="button"
                      onClick={() => onUseText(f.text)}
                      title="Replace the post text with this version"
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-border transition-colors hover:bg-muted"
                    >
                      <Icon className="size-3.5 shrink-0 text-primary" />
                      <span className="truncate">{f.title}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </Section>
        )}

        {r.visual && (
          <Section icon={FORMAT_ICON[format] ?? ImagePlus} title={VISUAL_LABEL[format] ?? 'Visual'}>
            <Notes items={r.visual.notes} />
            {r.visual.prompt && (format === 'image' || format === 'video') && <VisualPromptView kind={format} prompt={r.visual.prompt} />}
            {r.visual.slide_prompts && <SlidePromptsView prompts={r.visual.slide_prompts} />}
          </Section>
        )}

        {r.timing && (
          <Section icon={CalendarClock} title="Posting time">
            <p className="text-sm leading-relaxed">{r.timing.verdict}</p>
            {r.timing.suggested_time && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Clock className="size-3.5" /> Try {r.timing.suggested_time} ({zoneCity(tz.company)})
              </p>
            )}
            <Notes items={r.timing.suggestions} />
          </Section>
        )}

        {r.poll && (
          <Section
            icon={FORMAT_ICON.poll}
            title="Poll"
            action={
              <Button size="sm" variant="outline" onClick={() => onUsePoll(r.poll!.question, r.poll!.options)}>
                Replace poll
              </Button>
            }
          >
            <p className="text-sm font-medium">{r.poll.question}</p>
            <ul className="space-y-1.5">
              {r.poll.options.map((o) => (
                <li key={o} className="rounded-lg bg-muted/40 px-3 py-1.5 text-sm">
                  {o}
                </li>
              ))}
            </ul>
            <Notes items={r.poll.notes} />
          </Section>
        )}

        {(r.tips ?? []).length > 0 && (
          <Section icon={Lightbulb} title="Make it stronger">
            <Notes items={r.tips ?? []} />
            <Link to="/settings?tab=brand" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              Add proof points and facts in Brand & audience <ArrowRight className="size-3.5" />
            </Link>
          </Section>
        )}
      </div>
    </div>
  )
}
