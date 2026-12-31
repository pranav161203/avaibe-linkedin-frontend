import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getPlannedImageUrl } from '@/lib/api'
import { cn } from '@/lib/utils'
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGES } from '../constants'
import type { ImageSlot } from '../types'

/** The address an image slot shows: a saved image's, or a temporary one for a newly picked file */
export function useSlotUrl(slot: ImageSlot, postId?: number) {
  const [fileUrl, setFileUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!slot.file) return
    const u = URL.createObjectURL(slot.file)
    setFileUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [slot.file])
  if (slot.keep && postId) return getPlannedImageUrl(postId, slot.keep)
  return slot.file ? fileUrl : null
}

let nextKey = 0

/** Image posts: 1 image, or 2 to 20 posted as a multi-image post. Order is the posting order (drag or arrows). */
export function ImagesField({
  postId,
  images,
  setImages,
  showLabel = true,
}: {
  postId?: number
  images: ImageSlot[]
  setImages: (f: (s: ImageSlot[]) => ImageSlot[]) => void
  /** Off when the field sits under another heading (Carousel → Images) */
  showLabel?: boolean
}) {
  const [dragging, setDragging] = useState<number | null>(null)
  const room = MAX_IMAGES - images.length

  const add = (files: FileList | null) => {
    const picked = [...(files ?? [])]
    const ok = picked.filter((f) => IMAGE_TYPES.includes(f.type) && f.size <= MAX_IMAGE_BYTES)
    if (ok.length < picked.length) toast.error('Use JPG, PNG or GIF images up to 10 MB each')
    if (ok.length > room) toast.error(`A post can have at most ${MAX_IMAGES} images`)
    const slots = ok.slice(0, room).map((file) => ({ key: `new-${nextKey++}`, file, alt: '' }))
    if (slots.length) setImages((s) => [...s, ...slots])
  }
  const move = (from: number, to: number) =>
    setImages((s) => {
      if (to < 0 || to >= s.length || from === to) return s
      const next = [...s]
      const [it] = next.splice(from, 1)
      next.splice(to, 0, it)
      return next
    })

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        {showLabel && <Label className="font-semibold">Images</Label>}
        {images.length > 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {images.length > 1 ? 'Multi-image post · ' : ''}
            {images.length} of {MAX_IMAGES}
          </span>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((slot, i) => (
          <li
            key={slot.key}
            draggable={images.length > 1}
            onDragStart={() => setDragging(i)}
            onDragEnd={() => setDragging(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              if (dragging != null) move(dragging, i)
              setDragging(null)
            }}
            className={cn('min-w-0', dragging === i && 'opacity-50')}
          >
            <Tile slot={slot} postId={postId} n={i + 1} onRemove={() => setImages((s) => s.filter((x) => x.key !== slot.key))} />
            <div className="mt-1.5 flex items-center gap-1">
              <Input
                aria-label={`Alt text for image ${i + 1}`}
                value={slot.alt}
                maxLength={300}
                onChange={(e) => setImages((s) => s.map((x) => (x.key === slot.key ? { ...x, alt: e.target.value } : x)))}
                placeholder="Alt text"
                className="h-8 min-w-0 flex-1 rounded-lg text-xs"
              />
              {images.length > 1 && (
                <>
                  <Button size="icon-xs" variant="ghost" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ChevronLeft />
                  </Button>
                  <Button size="icon-xs" variant="ghost" aria-label="Move later" disabled={i === images.length - 1} onClick={() => move(i, i + 1)}>
                    <ChevronRight />
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
        {room > 0 && (
          <li className={cn(images.length === 0 && 'col-span-2 sm:col-span-3')}>
            <label
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-center text-sm text-muted-foreground hover:bg-muted',
                images.length === 0 ? 'px-3 py-6' : 'aspect-square',
              )}
            >
              <ImagePlus className="size-5" />
              <span className="font-medium text-foreground">{images.length ? 'Add more' : 'Add images'}</span>
              <span className="px-2 text-xs">
                <span className="whitespace-nowrap">JPG, PNG or GIF</span> <span className="whitespace-nowrap">· up to 10 MB</span>
                {images.length === 0 && <span className="whitespace-nowrap"> · up to 20 images</span>}
              </span>
              <input
                type="file"
                multiple
                accept={IMAGE_TYPES.join(',')}
                className="hidden"
                onChange={(e) => {
                  add(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>
          </li>
        )}
      </ul>
    </div>
  )
}

function Tile({ slot, postId, n, onRemove }: { slot: ImageSlot; postId?: number; n: number; onRemove: () => void }) {
  const url = useSlotUrl(slot, postId)
  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border">
      {url && <img src={url} alt={slot.alt} className="size-full object-cover" draggable={false} />}
      <span className="absolute bottom-1.5 left-1.5 rounded-md bg-background/85 px-1.5 text-xs font-medium tabular-nums">{n}</span>
      <Button size="icon-xs" variant="secondary" aria-label={`Remove image ${n}`} className="absolute top-1.5 right-1.5 shadow-sm" onClick={onRemove}>
        <X />
      </Button>
    </div>
  )
}
