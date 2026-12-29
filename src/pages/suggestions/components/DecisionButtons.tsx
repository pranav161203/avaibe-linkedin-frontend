import { toast } from 'sonner'
import { Ban, CheckCircle2, Ellipsis, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAuth } from '@/context/auth'
import type { DecisionStatus } from '@/lib/api'
import { useSaveDecision } from '@/pages/suggestions/queries'

/** A small menu to mark a suggestion done or not for us, or Restore once decided. Most suggestions move to Tracking by
 * themselves (a post saved from an idea, later posts that follow it, a gap that closed); this is for the rest. Only
 * records the team's decision; nothing is changed on LinkedIn. Admins and the owner only. */
export function DecisionButtons({ accountId, k, title, area, status }: { accountId: number; k: string; title: string; area: string; status?: DecisionStatus }) {
  const auth = useAuth()
  const decide = useSaveDecision(accountId)
  if (!auth.can('admin')) return null
  const set = (s: DecisionStatus | null, msg: string) =>
    decide.mutate({ key: k, status: s, title, area }, { onSuccess: () => toast.success(msg), onError: (e) => toast.error(e.message) })

  if (status)
    return (
      <Button size="sm" variant="ghost" disabled={decide.isPending} onClick={() => set(null, 'Back in the list')}>
        <Undo2 /> Restore
      </Button>
    )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size="icon-sm" variant="ghost" aria-label={`More for “${title}”`} disabled={decide.isPending} />}>
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={() => set('implemented', 'Moved to Tracking')}>
          <CheckCircle2 /> Mark as done
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => set('not_implemented', 'Moved to Tracking as not for us')}>
          <Ban /> Not for us
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
