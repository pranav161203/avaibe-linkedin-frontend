import { formatDistanceToNowStrict, parseISO } from 'date-fns'
import type { NewsArticle } from '@/lib/api'

const MAX_TOPIC_CHARS = 200

/** The editor, opened as a link post about this article: its headline as the topic and its address as the link. */
export function startPostLink(article: NewsArticle): string {
  const params = new URLSearchParams({
    from: 'news',
    format: 'article',
    topic: article.title.slice(0, MAX_TOPIC_CHARS),
    link: article.url,
  })
  return `/create?${params}`
}

/** "3 hours ago"; empty when the date is unknown. */
export function timeAgo(iso: string | null): string {
  return iso ? formatDistanceToNowStrict(parseISO(iso), { addSuffix: true }) : ''
}
