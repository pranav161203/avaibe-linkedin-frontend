import { Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { copy } from '../utils'

/** Post text the AI wrote, with Copy and Replace post. Used by Analyse and the chat. */
export function TextCard({ label, text, onUse, primary = true, header }: { label: string; text: string; onUse: (text: string) => void; primary?: boolean; header?: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl bg-muted/40 ring-1 ring-border">
      <div className="flex items-center gap-1 border-b border-border/60 py-1.5 pr-1.5 pl-4">
        {header ?? <span className="text-xs font-medium text-muted-foreground">{label}</span>}
        <button type="button" onClick={() => copy(text)} aria-label="Copy" className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
          <Copy className="size-3.5" />
        </button>
        <Button size="sm" variant={primary ? 'default' : 'ghost'} onClick={() => onUse(text)}>
          Replace post
        </Button>
      </div>
      <div className="px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap">{text}</div>
    </div>
  )
}
