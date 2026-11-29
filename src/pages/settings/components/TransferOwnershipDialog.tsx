import { toast } from 'sonner'
import { Crown, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { TeamMember } from '@/lib/api'
import { useTransferOwnership } from '@/pages/settings/queries'

/** Confirm handing the owner role to an admin. The current owner becomes an admin in the same step. */
export function TransferOwnershipDialog({ member, companyName, onClose }: { member: TeamMember; companyName: string; onClose: () => void }) {
  const transfer = useTransferOwnership()
  const who = member.name ?? member.email

  const confirm = () =>
    transfer.mutate(member.id, {
      onSuccess: () => {
        toast.success(`${who} is now the owner of ${companyName}`)
        onClose()
      },
      onError: (e) => toast.error(e.message),
    })

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transfer ownership to {who}?</DialogTitle>
          <DialogDescription>
            {who} will become the owner of {companyName}, and you will become an admin.
          </DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Only the owner can invite and remove admins, add or remove LinkedIn pages, and change company settings.</li>
          <li>You keep access to all of the company’s pages and data.</li>
          <li>To become the owner again, {who} must transfer ownership back to you.</li>
        </ul>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={transfer.isPending}>
            Cancel
          </Button>
          <Button onClick={confirm} disabled={transfer.isPending}>
            {transfer.isPending ? <Loader2 className="animate-spin" /> : <Crown />} Transfer ownership
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
