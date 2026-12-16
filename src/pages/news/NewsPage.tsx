import { PageHeader } from '@/components/common'
import { Skeleton } from '@/components/ui/skeleton'
import { ArticleList } from './components/ArticleList'
import { NewsFilters } from './components/NewsFilters'
import { SourcesNote } from './components/SourcesNote'
import { useNewsSelection } from './hooks/useNewsSelection'
import { useGetNews, useGetNewsTopics } from './queries'

/** News about the company's topics and market, from publishers' feeds and news APIs, ready to turn into a post. */
export function NewsPage() {
  const { data: meta, isLoading: loadingTopics } = useGetNewsTopics()
  const selection = useNewsSelection(meta)
  const { data, isLoading, isFetching } = useGetNews(selection.topic?.key, selection.scope)

  return (
    <div className="mx-auto max-w-page">
      <PageHeader eyebrow="Content" title="News" description="Current news on your topics and market. Start a post from any article." />

      {loadingTopics || !selection.topic ? (
        <Skeleton className="h-10 rounded-lg" />
      ) : (
        <NewsFilters
          topics={selection.topics}
          topic={selection.topic}
          onTopic={selection.setTopic}
          marketLabel={selection.regionLabel}
          scope={selection.scope}
          onScope={selection.setScope}
        />
      )}

      <div className="mt-6 grid gap-4">
        <ArticleList articles={data?.articles} loading={loadingTopics || isLoading} refreshing={isFetching && !isLoading} />
        {data && <SourcesNote sources={data.sources} />}
      </div>
    </div>
  )
}
