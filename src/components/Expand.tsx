import { useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Opens and closes its content smoothly: the height grows and the content fades in, then the reverse on close.
 * The content is only mounted while open or closing. Use it for every card or section that expands. */
export function Expand({ open, children }: { open: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  return (
    <div
      inert={!open}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && !open) setMounted(false)
      }}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
      )}
    >
      <div className="min-h-0 overflow-hidden">{mounted && children}</div>
    </div>
  )
}

/** The arrow on an expandable card: points right, turns down as it opens */
export function ExpandArrow({ open, className }: { open: boolean; className?: string }) {
  return <ChevronRight aria-hidden className={cn('size-4 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none', open && 'rotate-90', className)} />
}
