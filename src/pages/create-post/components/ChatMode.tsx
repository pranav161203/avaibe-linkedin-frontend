import { useEffect, useRef } from 'react'
import { SquarePen } from 'lucide-react'
import { scrollWithin } from '@/lib/scroll'
import { useChatSession } from '../hooks/useChatSession'
import type { Draft } from '../types'
import { ChatComposer } from './ChatComposer'
import { AiThinking } from '@/components/AiThinking'
import { ChatMessage } from './ChatMessage'
import { ChatQuickActions } from './ChatQuickActions'

/**
 * Chat with AI about the draft. The parent keys this by page, so switching pages starts a fresh chat.
 * The session itself (messages, research, sending) lives in useChatSession.
 */
export function ChatMode({
  accountId,
  draft,
  onUseText,
  getAttachment,
  initialText = '',
}: {
  accountId: number
  draft: Draft
  onUseText: (text: string) => void
  getAttachment: () => Promise<File | null>
  initialText?: string
}) {
  const session = useChatSession(accountId, draft, getAttachment, initialText)
  const bottom = useRef<HTMLDivElement>(null)
  const { entries, pending } = session
  const lastId = entries.at(-1)?.id
  const hasText = !!draft.caption.trim()

  useEffect(() => {
    // Only the chat scrolls to the latest message; the page stays where it is
    scrollWithin(bottom.current?.parentElement ?? null, bottom.current, 'end', true)
  }, [entries.length, pending])

  const pendingLabel = !session.research ? 'Writing' : session.news ? 'Reading the news' : 'Searching the web'
  return (
    <div className="space-y-3">
      {entries.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={session.reset}
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <SquarePen className="size-3.5" /> New chat
          </button>
        </div>
      )}
      <div className="max-h-[560px] space-y-5 overflow-y-auto">
        {!entries.length && !pending && <ChatQuickActions session={session} hasText={hasText} />}
        {entries.map((e) => (
          <ChatMessage key={e.id} entry={e} latest={e.id === lastId} session={session} onUseText={onUseText} />
        ))}
        {pending && <AiThinking label={pendingLabel} />}
        <div ref={bottom} />
      </div>
      <ChatComposer session={session} placeholder={entries.length ? 'Ask for a change…' : hasText ? 'Or describe what you want…' : 'What’s the post about?'} />
    </div>
  )
}
