import { Repeat, Scissors, WandSparkles, Zap } from 'lucide-react'
import type { ChatSession } from '../hooks/useChatSession'

/** First steps for a draft that has text; each sends its message straight away */
const ACTIONS = [
  { icon: WandSparkles, label: 'Polish this draft', message: 'Polish this draft.' },
  { icon: Zap, label: 'Sharpen the opening line', message: 'Sharpen the opening line so people stop scrolling.' },
  { icon: Scissors, label: 'Make it shorter', message: 'Make it shorter and tighter.' },
  { icon: Repeat, label: 'Try a different angle', message: 'Rewrite it from a different angle.' },
]

/** What the chat shows before the first message */
export function ChatQuickActions({ session, hasText }: { session: ChatSession; hasText: boolean }) {
  if (!hasText) return <p className="py-6 text-center text-sm text-muted-foreground">Tell me what the post is about and I’ll write a first draft.</p>
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">How can I help with this post?</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {ACTIONS.map((a) => (
          <button
            key={a.label}
            type="button"
            disabled={!session.canAsk}
            onClick={() => session.ask(a.message)}
            className="flex items-center gap-2.5 rounded-xl bg-muted/50 px-3.5 py-3 text-left text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
          >
            <a.icon className="size-4 shrink-0 text-primary" />
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}
