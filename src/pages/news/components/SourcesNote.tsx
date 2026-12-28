import type { NewsSourceState } from '@/lib/api'
import { timeAgo } from '../utils'

/** One line under the list: where the news came from, how fresh each source is, and which ones gave nothing. */
export function SourcesNote({ sources }: { sources: NewsSourceState[] }) {
  if (!sources.length) return null
  return (
    <p className="text-xs text-muted-foreground">
      Sources:{' '}
      {sources.map((s, i) => (
        <span key={s.key}>
          {i > 0 && ' · '}
          {s.name} {describe(s)}
        </span>
      ))}
    </p>
  )
}

function describe(s: NewsSourceState): string {
  if (!s.ok && s.note) return `(${s.note.toLowerCase()})`
  const updated = timeAgo(s.updated_at)
  return updated ? `(${s.count}, updated ${updated})` : `(${s.count})`
}
