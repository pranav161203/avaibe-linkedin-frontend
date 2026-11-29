import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AddCompanyForm } from './AddCompanyForm'
import { PendingInvitations } from './PendingInvitations'

/** "Add company" from the sidebar switcher or the profile menu, for someone who skipped it at sign-up. */
export function AddCompanyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add your company</DialogTitle>
          <DialogDescription>You will be its owner, and can invite your colleagues as admins.</DialogDescription>
        </DialogHeader>
        <PendingInvitations onJoined={onClose} />
        <AddCompanyForm
          onCreated={(c) => {
            toast.success(`${c.name} added`)
            onClose()
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
