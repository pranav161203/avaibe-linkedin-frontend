import { useState } from 'react'
import { Globe } from 'lucide-react'
import type { PlannedDetails, PlannedFormat } from '@/lib/api'
import { cn } from '@/lib/utils'

/** What LinkedIn shows before "…more": the first lines, up to about 210 characters. */
function hookPreview(caption: string): string {
  const lines = caption.trim().split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ')
  return lines.length > 210 ? `${lines.slice(0, 210).trimEnd()}…` : lines
}

export function FeedPreview({
  accountName,
  caption,
  format,
  details,
  images = [],
}: {
  accountName: string
  caption: string
  format: PlannedFormat
  details: PlannedDetails
  /** Image posts: the images' addresses in posting order */
  images?: string[]
}) {
  const [expanded, setExpanded] = useState(false)
  const short = hookPreview(caption)
  const cut = short.endsWith('…') || caption.trim().split('\n').length > 3
  const letters = accountName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
      <div className="flex items-center gap-3 px-4 pt-4">
        <span className="flex size-11 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">{letters}</span>
        <div className="leading-tight">
          <div className="text-sm font-semibold">{accountName}</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            Now · <Globe className="size-3" />
          </div>
        </div>
      </div>
      <div className="px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
        {expanded || !cut ? caption : short.replace(/…$/, '')}
        {cut && !expanded && (
          <button type="button" onClick={() => setExpanded(true)} className="ml-1 text-muted-foreground hover:underline">
            …see more
          </button>
        )}
      </div>
      {format === 'image' && images.length > 0 && <ImageGrid images={images} />}
      {format === 'carousel' && (
        <div className="border-t bg-muted/40 py-10 text-center text-xs text-muted-foreground">PDF carousel: {details.document_title || 'untitled'}</div>
      )}
      {format === 'video' && <div className="border-t bg-muted/40 py-10 text-center text-xs text-muted-foreground">Video</div>}
      {format === 'article' && <div className="border-t bg-muted/40 px-4 py-4 text-sm font-semibold">{details.title || 'Article title'}</div>}
      {format === 'poll' && (
        <div className="space-y-2 border-t px-4 py-4">
          <div className="text-sm font-semibold">{details.question || 'Poll question'}</div>
          {(details.options ?? [])
            .filter((o) => o.trim())
            .map((o) => (
              <div key={o} className="rounded-full px-4 py-1.5 text-center text-sm font-medium text-primary ring-1 ring-primary">
                {o}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

/** LinkedIn's layout: one image full width; two side by side; three or more as one large image over a row of up to
 * three, the last showing how many more there are */
function ImageGrid({ images }: { images: string[] }) {
  if (images.length === 1) return <img src={images[0]} alt="" className="max-h-80 w-full border-t object-cover" />
  if (images.length === 2)
    return (
      <div className="grid grid-cols-2 gap-0.5 border-t">
        {images.map((src, i) => (
          <img key={i} src={src} alt="" className="aspect-square w-full object-cover" />
        ))}
      </div>
    )
  const row = images.slice(1, 4)
  const more = images.length - 4
  return (
    <div className="space-y-0.5 border-t">
      <img src={images[0]} alt="" className="aspect-[3/2] w-full object-cover" />
      <div className={cn('grid gap-0.5', row.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
        {row.map((src, i) => (
          <div key={i} className="relative">
            <img src={src} alt="" className="aspect-square w-full object-cover" />
            {more > 0 && i === row.length - 1 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-xl font-semibold text-white">+{more}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
