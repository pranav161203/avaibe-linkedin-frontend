import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import type { NewsArticle } from '@/lib/api'
import { startPostLink, timeAgo } from '../utils'

const MIN_IMAGE_WIDTH = 120

/** One article: picture, headline (opens the publisher's page), publisher and age, summary, and "Start post". */
export function ArticleCard({ article }: { article: NewsArticle }) {
  const [imageFailed, setImageFailed] = useState(false)
  const age = timeAgo(article.published_at)

  return (
    <li className="flex flex-wrap items-start gap-4 rounded-xl p-4 ring-1 ring-border sm:flex-nowrap">
      {article.image && !imageFailed && (
        <img
          src={article.image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          // Some feeds send a tracking pixel or site icon instead of a photo.
          onLoad={(e) => e.currentTarget.naturalWidth < MIN_IMAGE_WIDTH && setImageFailed(true)}
          className="hidden size-20 shrink-0 rounded-lg bg-secondary object-cover sm:block"
        />
      )}
      <div className="min-w-0 flex-1">
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="group inline leading-snug font-medium hover:underline">
          {article.title}
          <ExternalLink className="ml-1 inline size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
        </a>
        <p className="mt-1 text-xs text-muted-foreground">
          {article.source}
          {age && <> · {age}</>}
        </p>
        {article.summary && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.summary}</p>}
      </div>
      <Link to={startPostLink(article)} className={buttonVariants({ size: 'sm', variant: 'outline' })}>
        Start post
      </Link>
    </li>
  )
}
