import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The AI's mark beside its messages; it pulses while the AI works */
export function AiMark({ busy }: { busy?: boolean }) {
  return <Sparkles className={cn('mt-0.5 size-4 shrink-0 text-primary', busy && 'animate-pulse')} />
}

/** While the AI works: three dots and what it's doing */
export function AiThinking({ label }: { label: string }) {
  return (
    <div className="flex gap-3" role="status">
      <AiMark busy />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex gap-1">
          {[0, 150, 300].map((d) => (
            <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: `${d}ms` }} />
          ))}
        </span>
        {label}
      </div>
    </div>
  )
}
