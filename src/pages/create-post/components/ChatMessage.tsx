import { useState } from 'react'
import { ChevronDown, ChevronUp, Copy, Globe, Newspaper, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ChatTurn } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { ChatSession } from '../hooks/useChatSession'
import type { ChatEntry } from '../types'
import { copy } from '../utils'

/** Ways to refine a draft, offered under the newest one; each sends its message straight away */
const REFINE = ['Shorter', 'Stronger opening', 'More conversational', 'More formal']

function Mark({ busy }: { busy?: boolean }) {
  return <Sparkles className={cn('mt-0.5 size-4 shrink-0 text-primary', busy && 'animate-pulse')} />
}

/** While the AI answers: three dots and what it's doing */
export function ChatPending({ label }: { label: string }) {
  return (
    <div className="flex gap-3" role="status">
      <Mark busy />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex gap-1">
          {[0, 150, 300].map((d) => (
            <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: `${d}ms` }} />
          ))}
        </span>
        {label}
      </div>
    </div>
  )
}

/** Where the research came from, as one quiet line of links */
function Sources({ turn }: { turn: ChatTurn }) {
  if (!turn.sources?.length) return null
  const Icon = turn.searches ? Globe : Newspaper
  return (
    <div className="flex gap-1.5 text-xs text-muted-foreground">
      <Icon className="mt-0.5 size-3.5 shrink-0" />
      <div className="min-w-0">
        {turn.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ' · '}
            <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-foreground hover:underline">
              {s.title}
            </a>
          </span>
        ))}
      </div>
    </div>
  )
}

/** A post the AI wrote. Earlier versions fold into one line so the newest one stands out. */
function DraftCard({ text, latest, onUse }: { text: string; latest: boolean; onUse: (text: string) => void }) {
  const [open, setOpen] = useState(false)
  if (!latest && !open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-xl bg-muted/40 px-4 py-2.5 text-left text-xs ring-1 ring-border transition-colors hover:bg-muted"
      >
        <span className="shrink-0 font-medium text-muted-foreground">Earlier draft</span>
        <span className="min-w-0 flex-1 truncate">{text.split('\n').find((l) => l.trim())}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
    )
  return (
    <div className="overflow-hidden rounded-xl bg-muted/40 ring-1 ring-border">
      <div className="flex items-center gap-1 border-b border-border/60 py-1.5 pr-1.5 pl-4">
        {latest ? (
          <span className="text-xs font-medium text-muted-foreground">Draft</span>
        ) : (
          <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
            Earlier draft <ChevronUp className="size-3.5" />
          </button>
        )}
        <button type="button" onClick={() => copy(text)} aria-label="Copy" className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
          <Copy className="size-3.5" />
        </button>
        <Button size="sm" variant={latest ? 'default' : 'ghost'} onClick={() => onUse(text)}>
          Replace post
        </Button>
      </div>
      <div className="px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap">{text}</div>
    </div>
  )
}

/** Tap-to-send replies under the newest AI turn: its question's answers, or ways to refine its draft */
function Replies({ options, session }: { options: string[]; session: ChatSession }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          disabled={!session.canAsk}
          onClick={() => session.ask(o)}
          className="rounded-full px-3 py-1 text-xs font-medium ring-1 ring-border transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
        >
          {o}
        </button>
      ))}
    </div>
  )
}

/** One message: the team's (a soft bubble on the right) or the AI's (plain text, sources, its question, its draft) */
export function ChatMessage({ entry, latest, session, onUseText }: { entry: ChatEntry; latest: boolean; session: ChatSession; onUseText: (text: string) => void }) {
  if (entry.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-sm break-words whitespace-pre-wrap">{entry.content}</div>
      </div>
    )
  }
  const { turn } = entry
  const question = turn.questions[0]
  const replies = !latest || session.pending ? null : question ? question.options : turn.draft_text ? REFINE : null
  return (
    <div className="flex gap-3">
      <Mark />
      <div className="min-w-0 flex-1 space-y-3">
        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{turn.message}</p>
        <Sources turn={turn} />
        {turn.draft_text && <DraftCard text={turn.draft_text} latest={latest} onUse={onUseText} />}
        {question && <p className="text-sm font-medium">{question.question}</p>}
        {replies && <Replies options={replies} session={session} />}
      </div>
    </div>
  )
}
