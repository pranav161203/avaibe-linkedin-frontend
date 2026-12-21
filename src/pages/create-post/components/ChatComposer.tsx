import { ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { MAX_MESSAGE_CHARS, type ChatSession } from '../hooks/useChatSession'
import { ResearchToggle } from './ResearchToggle'

/** The count appears once a message gets near the limit */
const SHOW_COUNT_FROM = MAX_MESSAGE_CHARS - 300

/** One rounded box: the message, the research switch and the send button */
export function ChatComposer({ session, placeholder }: { session: ChatSession; placeholder: string }) {
  const { text } = session
  if (session.blocked) return <p className="rounded-2xl bg-muted/40 px-4 py-3 text-center text-sm text-muted-foreground">{session.blocked}</p>
  return (
    <div className="space-y-1.5">
      <div className="rounded-2xl bg-card ring-1 ring-border transition-shadow focus-within:ring-2 focus-within:ring-ring/40">
        <Textarea
          value={text}
          onChange={(ev) => session.setText(ev.target.value)}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter' && !ev.shiftKey) {
              ev.preventDefault()
              session.submit()
            }
          }}
          maxLength={MAX_MESSAGE_CHARS}
          rows={1}
          aria-label="Message"
          placeholder={placeholder}
          className="max-h-40 min-h-11 resize-none overflow-y-auto rounded-2xl border-0 bg-transparent px-4 pt-3 pb-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <div className="flex items-center gap-2 px-2 pb-2">
          <ResearchToggle on={session.research} onChange={session.setResearch} news={session.news} />
          {text.length >= SHOW_COUNT_FROM && (
            <span className={cn('ml-auto text-[11px] tabular-nums', text.length >= MAX_MESSAGE_CHARS ? 'text-destructive' : 'text-muted-foreground')}>
              {text.length}/{MAX_MESSAGE_CHARS}
            </span>
          )}
          <Button size="icon-sm" onClick={session.submit} disabled={!session.canAsk || !text.trim()} aria-label="Send" className={cn('rounded-full', text.length < SHOW_COUNT_FROM && 'ml-auto')}>
            <ArrowUp />
          </Button>
        </div>
      </div>
      {session.notice && <p className="text-center text-xs text-muted-foreground">{session.notice}</p>}
    </div>
  )
}
