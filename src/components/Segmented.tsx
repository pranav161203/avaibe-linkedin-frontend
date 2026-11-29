import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type SegmentedOption<T extends string> = { value: T; label: string; icon?: LucideIcon }

/**
 * A small switch between a few views (Followers / Visitors, Paste text / Upload file...): the selected one is raised.
 * fill: the options share the full width equally (otherwise each is as wide as its label, wrapping if needed).
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  fill,
  className,
}: {
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (v: T) => void
  /** What is being chosen, for screen readers */
  label: string
  fill?: boolean
  className?: string
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('gap-1 rounded-lg bg-secondary p-1', fill ? 'grid' : 'flex w-fit flex-wrap', className)}
      style={fill ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` } : undefined}
    >
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
            o.value === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.icon && <o.icon className="size-3.5" />}
          {o.label}
        </button>
      ))}
    </div>
  )
}
