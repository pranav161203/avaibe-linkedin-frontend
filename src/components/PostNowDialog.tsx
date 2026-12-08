import { Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

/** The last check before the app posts on the company page: it goes live at once and can't be taken back here */
export function PostNowDialog({ open, pageName, busy, onConfirm, onClose }: { open: boolean; pageName: string; busy: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Post on {pageName} now?</DialogTitle>
          <DialogDescription>It goes live on LinkedIn straight away. To change or remove it later, use LinkedIn.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Send />} Post now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
