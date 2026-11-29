import { CalendarClock, Copy, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FeedPreview } from '@/components/FeedPreview'
import { useTz } from '@/context/timezone'
import { getPlannedImageUrl, type PlannedPost } from '@/lib/api'

/** Approve a draft: for its planned time (a reminder appears then), or to post now (the text is copied). */
export function ApproveDialog({
  open,
  onClose,
  p,
  accountName,
  busy,
  onEdit,
  onApprove,
}: {
  open: boolean
  onClose: () => void
  p: PlannedPost
  accountName: string
  busy: boolean
  onEdit: () => void
  onApprove: (now: boolean) => void
}) {
  const tz = useTz()
  const later = !!p.scheduled_at && new Date(p.scheduled_at).getTime() > Date.now()
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-x-hidden overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>Review the post as it will appear on LinkedIn.</DialogDescription>
        </DialogHeader>
        <FeedPreview
          accountName={accountName}
          caption={p.caption}
          format={p.format}
          details={p.details ?? {}}
          imageSrc={p.has_image ? getPlannedImageUrl(p.id, p.approved_at ?? p.id.toString()) : null}
        />
        <p className="rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          {later
            ? `At ${tz.weekday(p.scheduled_at!)} ${tz.dual(p.scheduled_at!)} a reminder appears to post it on LinkedIn.`
            : 'The text is copied for you to post on LinkedIn. Then select Mark as posted.'}
        </p>
        <DialogFooter className="flex-wrap gap-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="outline" onClick={onEdit} disabled={busy}>
            <Pencil /> Edit
          </Button>
          {later && (
            <Button variant="outline" onClick={() => onApprove(true)} disabled={busy}>
              <Copy /> Post now
            </Button>
          )}
          <Button onClick={() => onApprove(!later)} disabled={busy}>
            {later ? <CalendarClock /> : <Copy />} {busy ? 'Saving…' : later ? 'Approve' : 'Post now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
