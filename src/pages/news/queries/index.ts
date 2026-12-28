import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getNews, getNewsTopics, type NewsScope } from '@/lib/api'

// The backend decides when each news source is asked again (its own limits), so the page can stay quiet for a while
const TOPICS_FRESH_MS = 30 * 60_000
const NEWS_FRESH_MS = 10 * 60_000

export const useGetNewsTopics = () => {
  return useQuery({
    queryKey: ['news', 'topics'],
    queryFn: getNewsTopics,
    staleTime: TOPICS_FRESH_MS,
  })
}

export const useGetNews = (topic: string | undefined, scope: NewsScope) => {
  return useQuery({
    queryKey: ['news', 'list', topic, scope],
    queryFn: () => getNews(topic!, scope),
    enabled: !!topic,
    staleTime: NEWS_FRESH_MS,
    // Switching topics keeps the old list on screen (dimmed) until the new one arrives
    placeholderData: keepPreviousData,
  })
}
