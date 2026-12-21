import { Globe, Newspaper } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The chat's research switch, inside the message box: web search with Claude, or the News page's sources with a model that can't search */
export function ResearchToggle({ on, onChange, news }: { on: boolean; onChange: (on: boolean) => void; news: boolean }) {
  const Icon = news ? Newspaper : Globe
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      title={news ? 'Use matching articles from your news sources' : 'Search the web for current news, events and competitor pages (costs a little more)'}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors',
        on ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <Icon className="size-3.5" />
      {news ? 'News' : 'Web'}
    </button>
  )
}
