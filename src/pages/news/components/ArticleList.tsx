import { Newspaper } from 'lucide-react'
import { EmptyState } from '@/components/common'
import { Skeleton } from '@/components/ui/skeleton'
import type { NewsArticle } from '@/lib/api'
import { cn } from '@/lib/utils'
import { ArticleCard } from './ArticleCard'

const LOADING_ROWS = 5

export function ArticleList({ articles, loading, refreshing }: { articles: NewsArticle[] | undefined; loading: boolean; refreshing: boolean }) {
  if (loading) {
    return (
      <div className="grid gap-3">
        {Array.from({ length: LOADING_ROWS }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }
  if (!articles?.length) {
    return <EmptyState icon={Newspaper}>No news for this topic right now. Try another topic or region.</EmptyState>
  }
  return (
    <ul className={cn('grid gap-3 transition-opacity', refreshing && 'opacity-60')} aria-busy={refreshing}>
      {articles.map((a) => (
        <ArticleCard key={a.url} article={a} />
      ))}
    </ul>
  )
}
