import { toast } from 'sonner'
import { CheckCircle2, Trash2, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuth } from '@/context/auth'
import type { DecisionStatus } from '@/lib/api'
import { useSaveDecision } from '@/pages/suggestions/queries'

type Props = { accountId: number; k: string; title: string; area: string }

function useDecide({ accountId, k, title, area }: Props) {
  const decide = useSaveDecision(accountId)
  const set = (s: DecisionStatus | null, msg: string, undo = false) =>
    decide.mutate(
      { key: k, status: s, title, area },
      {
        onSuccess: () => toast.success(msg, undo ? { action: { label: 'Undo', onClick: () => set(null, 'Back in the list') } } : undefined),
        onError: (e) => toast.error(e.message),
      },
    )
  return { set, pending: decide.isPending }
}

/** Remove (a bin icon, with Undo) on every suggestion, plus Mark as done on one the app cannot see done (page set-up on
 * LinkedIn, ideas that aren't posts); Restore once decided. Every other suggestion moves to Tracking by itself (a post
 * saved from an idea, later posts that follow it, a gap that closed). A removed one is kept in Tracking as Removed.
 * Only records the team's decision; nothing is changed on LinkedIn. Admins and the owner only. */
export function DecisionButtons({ status, manual = false, ...props }: Props & { status?: DecisionStatus; manual?: boolean }) {
  const auth = useAuth()
  const { set, pending } = useDecide(props)
  if (!auth.can('admin')) return null

  if (status)
    return (
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => set(null, 'Back in the list')}>
        <Undo2 /> Restore
      </Button>
    )
  return (
    <>
      {manual && (
        <Button size="sm" disabled={pending} onClick={() => set('implemented', 'Done. Moved to Tracking', true)}>
          <CheckCircle2 /> Mark as done
        </Button>
      )}
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove “${props.title}”`}
              disabled={pending}
              onClick={() => set('not_implemented', 'Removed', true)}
              className="rounded-full text-muted-foreground hover:bg-muted-foreground/12 hover:text-foreground"
            />
          }
        >
          <Trash2 />
        </TooltipTrigger>
        <TooltipContent>Remove</TooltipContent>
      </Tooltip>
    </>
  )
}
