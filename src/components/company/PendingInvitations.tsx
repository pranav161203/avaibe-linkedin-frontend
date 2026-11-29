import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Loader2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import { acceptInvitation } from '@/lib/api'

/** Someone without a company who has been invited to one: join it from here (they become an admin). */
export function PendingInvitations({ onJoined }: { onJoined?: () => void }) {
  const { me } = useAuth()
  const qc = useQueryClient()
  const join = useMutation({
    mutationFn: acceptInvitation,
    onSuccess: async () => {
      await qc.invalidateQueries()
      toast.success('You have joined the company')
      onJoined?.()
    },
    onError: (e) => toast.error(e.message),
  })
  const invitations = me?.invitations ?? []
  if (invitations.length === 0) return null

  return (
    <ul className="space-y-2">
      {invitations.map((i) => (
        <li key={i.id} className="flex items-center gap-3 rounded-lg border bg-primary/5 px-3 py-2.5 text-sm">
          <Mail className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            You have been invited to join <b>{i.company}</b>
            {i.invited_by && <span className="block truncate text-xs text-muted-foreground">by {i.invited_by}</span>}
          </span>
          <Button size="sm" disabled={join.isPending} onClick={() => join.mutate(i.id)}>
            {join.isPending && join.variables === i.id && <Loader2 className="animate-spin" />} Join
          </Button>
        </li>
      ))}
    </ul>
  )
}
