import { useState } from 'react'
import { CalendarClock, Copy, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FeedPreview } from '@/components/FeedPreview'
import { useTz } from '@/context/timezone'
import { getPlannedImageUrl, type PlannedPost } from '@/lib/api'

/** Approve a draft: for its planned time (the app posts it then, or a reminder appears), or to post now (the text is
 * copied). `canAuto`: the app can post this one itself. */
export function ApproveDialog({
  open,
  onClose,
  p,
  accountName,
  busy,
  canAuto,
  onEdit,
  onApprove,
}: {
  open: boolean
  onClose: () => void
  p: PlannedPost
  accountName: string
  busy: boolean
  canAuto: boolean
  onEdit: () => void
  onApprove: (now: boolean, auto: boolean) => void
}) {
  const tz = useTz()
  const later = !!p.scheduled_at && new Date(p.scheduled_at).getTime() > Date.now()
  const [autoOn, setAutoOn] = useState(true)
  const auto = later && canAuto && autoOn
  const when = later ? `${tz.weekday(p.scheduled_at!)} ${tz.dual(p.scheduled_at!)}` : ''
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
          images={p.images.map((i) => getPlannedImageUrl(p.id, i.id))}
        />
        {later && canAuto && (
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox checked={autoOn} onChange={(e) => setAutoOn(e.target.checked)} />
            Post automatically at {when}
          </label>
        )}
        <p className="rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          {auto
            ? 'The app posts it on the page at that time. Editing it or withdrawing approval cancels this.'
            : later
              ? `At ${when} a reminder appears to post it on LinkedIn.`
              : 'The text is copied for you to post on LinkedIn. Then select Mark as posted.'}
          {!auto && p.target_geos.length > 0 && ` On LinkedIn, set the audience to followers in ${p.target_geos.map((t) => t.name).join(', ')}.`}
        </p>
        <DialogFooter className="flex-wrap gap-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="outline" onClick={onEdit} disabled={busy}>
            <Pencil /> Edit
          </Button>
          {later && (
            <Button variant="outline" onClick={() => onApprove(true, false)} disabled={busy}>
              <Copy /> Post now
            </Button>
          )}
          <Button onClick={() => onApprove(!later, auto)} disabled={busy}>
            {later ? <CalendarClock /> : <Copy />} {busy ? 'Saving…' : auto ? 'Schedule' : later ? 'Approve' : 'Post now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
