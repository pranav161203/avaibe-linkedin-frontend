import { Segmented } from '@/components/Segmented'
import type { NewsScope, NewsTopic } from '@/lib/api'

/** Which topic to read, and (when the topic has one) worldwide or only the company's market. */
export function NewsFilters({
  topics,
  topic,
  onTopic,
  marketLabel,
  scope,
  onScope,
}: {
  topics: NewsTopic[]
  topic: NewsTopic
  onTopic: (key: string) => void
  /** null hides the region switch */
  marketLabel: string | null
  scope: NewsScope
  onScope: (scope: NewsScope) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <Segmented label="Topic" options={topics.map((t) => ({ value: t.key, label: t.label }))} value={topic.key} onChange={onTopic} />
      {marketLabel && (
        <Segmented
          label="Region"
          options={[
            { value: 'world', label: 'Worldwide' },
            { value: 'market', label: marketLabel },
          ]}
          value={scope}
          onChange={onScope}
        />
      )}
    </div>
  )
}
