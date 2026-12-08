import { toast } from 'sonner'
import { CheckCircle2, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import type { DecisionStatus } from '@/lib/api'
import { useSaveDecision } from '@/pages/suggestions/queries'

/** Implemented / Later / Not implementing on a suggestion, or Restore once decided. Only records the team's decision
 * (and starts its tracking record); nothing is changed on LinkedIn or in the app. Admins and the owner only. */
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
    <>
      <Button size="sm" variant="outline" disabled={decide.isPending} onClick={() => set('implemented', 'Marked as implemented. Tracking its results for 30 days.')}>
        <CheckCircle2 /> Implemented
      </Button>
      <Button size="sm" variant="ghost" title="Snooze for 7 days" disabled={decide.isPending} onClick={() => set('later', 'Snoozed for 7 days')}>
        Later
      </Button>
      <Button size="sm" variant="ghost" disabled={decide.isPending} onClick={() => set('not_implemented', 'Marked as not implemented')}>
        Not implementing
      </Button>
    </>
  )
}
