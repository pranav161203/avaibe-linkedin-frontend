import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { getPlannedImageUrl, type PlannedDetails, type PlannedFormat } from '@/lib/api'
import { FeedPreview } from '@/components/FeedPreview'
import type { ImageSlot } from '../types'

export function PreviewDialog({
  open,
  onClose,
  accountName,
  caption,
  format,
  details,
  images,
  postId,
}: {
  open: boolean
  onClose: () => void
  accountName: string
  caption: string
  format: PlannedFormat
  details: PlannedDetails
  images: ImageSlot[]
  postId?: number
}) {
  const [urls, setUrls] = useState<string[]>([])
  useEffect(() => {
    if (!open) return
    // New files get temporary addresses while the preview is open; saved images load from the API
    const made: string[] = []
    const next = images.map((s) => {
      if (s.file) {
        made.push(URL.createObjectURL(s.file))
        return made[made.length - 1]
      }
      return s.keep && postId ? getPlannedImageUrl(postId, s.keep) : ''
    })
    setUrls(next.filter(Boolean))
    return () => made.forEach((u) => URL.revokeObjectURL(u))
  }, [open, images, postId])
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>Approximate appearance in the LinkedIn feed. Line breaks and truncation vary by device.</DialogDescription>
        </DialogHeader>
        <FeedPreview accountName={accountName} caption={caption} format={format} details={details} images={urls} />
      </DialogContent>
    </Dialog>
  )
}
