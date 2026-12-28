import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth'
import { aiLeft, leftText } from '@/lib/ai-left'
import { useGetPostChatStatus, useSendPostChat } from '../queries'
import type { ChatEntry, Draft } from '../types'
import { assistantText } from '../utils'

/** Longest message the team can type (the server accepts more, but a chat message this long is a mistake) */
export const MAX_MESSAGE_CHARS = 2000

/** The messages left in this chat are mentioned only once this few are left */
const LOW = 4

/**
 * One chat session about a draft. The server keeps nothing between messages: every message sends the whole
 * conversation plus the current draft, so the session lives here.
 *
 * - entries: the conversation, each with a stable id. The team always speaks first (a quick action or a typed message).
 * - research: look things up first (web search with Claude, the News page's sources with a free model).
 */
export function useChatSession(accountId: number, draft: Draft, getAttachment: () => Promise<File | null>, initialText = '') {
  const auth = useAuth()
  const status = useGetPostChatStatus(accountId)
  const send = useSendPostChat(accountId)
  const nextId = useRef(0)
  const [entries, setEntries] = useState<ChatEntry[]>([])
  const [text, setText] = useState(initialText.slice(0, MAX_MESSAGE_CHARS))
  const [research, setResearch] = useState(false)

  const s = status.data
  const limit = s?.session_limit ?? 0
  const quota = s ? aiLeft(s.daily_limit, s.messages_today, s.service_left) : null
  const leftToday = quota?.left ?? null
  const leftInChat = limit - entries.length
  const full = !!s && leftInChat <= 0
  const ready = !!s?.configured && auth.can('admin') && leftToday !== 0
  const canAsk = ready && !send.isPending && !full

  /** Send one message from the team. On failure the conversation goes back and the text returns to the box. */
  const ask = (message: string) => {
    const content = message.trim()
    if (!canAsk || !content) return
    const before = entries
    const history: ChatEntry[] = [...entries, { id: nextId.current++, role: 'user', content }]
    setEntries(history)
    setText('')
    send.mutate(
      {
        body: {
          account_id: accountId,
          format: draft.format,
          caption: draft.caption,
          topic: draft.topic.trim() || null,
          industry: draft.industry.trim() || null,
          goal: draft.goal,
          messages: history.map((e) => (e.role === 'user' ? { role: 'user', content: e.content } : { role: 'assistant', content: assistantText(e.turn) })),
          web_search: research,
        },
        getAttachment,
      },
      {
        onSuccess: (r) => setEntries((list) => [...list, { id: nextId.current++, role: 'assistant', turn: r.result }]),
        onError: (e) => {
          toast.error(e.message)
          setEntries(before)
          setText(content)
        },
      },
    )
  }

  /** What's left today, and the messages left in this chat once few are */
  const notice = !ready
    ? null
    : full
      ? `This chat has reached ${limit} messages. Start a new chat to keep going.`
      : [quota && leftText(quota, 'AI message', 'AI messages'), leftInChat <= LOW && `${leftInChat} ${leftInChat === 1 ? 'message' : 'messages'} left in this chat`]
          .filter(Boolean)
          .join(' · ') || null

  return {
    entries,
    text,
    setText: (value: string) => setText(value.slice(0, MAX_MESSAGE_CHARS)),
    research,
    setResearch,
    pending: send.isPending,
    /** Why the chat can't be used (no permission, or today's limit used up). A missing AI service is shown by the panel. */
    blocked: !s?.configured ? null : !auth.can('admin') ? 'Only admins can use the AI chat.' : quota && quota.left === 0 ? leftText(quota, 'AI message', 'AI messages') : null,
    notice,
    /** The AI service can't search the web: research reads the News page's sources */
    news: s?.web_search === false,
    canAsk,
    ask,
    submit: () => ask(text),
    reset: () => {
      setEntries([])
      setText('')
    },
  }
}

export type ChatSession = ReturnType<typeof useChatSession>
