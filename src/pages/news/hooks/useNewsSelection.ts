import { useSearchParams } from 'react-router-dom'
import type { NewsScope, NewsTopics } from '@/lib/api'

/**
 * The topic and region being read, kept in the address (?topic=ai&scope=market) so a link or the Back button returns
 * to the same view. An unknown topic falls back to the first; the region applies only to topics that have one.
 */
export function useNewsSelection(meta: NewsTopics | undefined) {
  const [params, setParams] = useSearchParams()
  const topics = meta?.topics ?? []
  const topic = topics.find((t) => t.key === params.get('topic')) ?? topics[0]
  const hasRegion = !!meta?.market_label && !!topic && !topic.worldwide_only && topic.key !== 'market'
  const scope: NewsScope = hasRegion && params.get('scope') === 'market' ? 'market' : 'world'

  const select = (next: { topic?: string; scope?: NewsScope }) =>
    setParams(
      (p) => {
        if (next.topic) p.set('topic', next.topic)
        if (next.scope) p.set('scope', next.scope)
        return p
      },
      { replace: true },
    )

  return {
    topics,
    topic,
    scope,
    /** The market's name when this topic can be narrowed to it, else null */
    regionLabel: hasRegion ? meta!.market_label : null,
    setTopic: (key: string) => select({ topic: key }),
    setScope: (s: NewsScope) => select({ scope: s }),
  }
}
