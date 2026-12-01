import { useState } from 'react'
import { toast } from 'sonner'
import { Segmented } from '@/components/Segmented'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { ExperimentWeeks } from '@/lib/api'
import { TEST_WEEKS } from '../constants'
import { useStartExperiment } from '../queries'

/** "Try it": start a test of one suggestion or idea */
export function StartTestDialog({
  accountId,
  itemKey,
  title,
  metric,
  metricLabel,
  onClose,
}: {
  accountId: number
  itemKey: string
  title: string
  metric: string
  metricLabel: string
  onClose: () => void
}) {
  const [weeks, setWeeks] = useState<`${ExperimentWeeks}`>('4')
  const start = useStartExperiment(accountId)

  const submit = () =>
    start.mutate(
      { key: itemKey, title, metric, weeks: Number(weeks) as ExperimentWeeks },
      {
        onSuccess: () => {
          toast.success('Test started')
          onClose()
        },
        onError: (e) => toast.error(e.message),
      },
    )

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Try it as a test</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div>
            <div className="mb-1.5 font-medium">How long</div>
            <Segmented label="Test length" options={TEST_WEEKS} value={weeks} onChange={setWeeks} fill />
          </div>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Link the posts you publish for this test.</li>
            <li>
              Measured on median <b className="text-foreground">{metricLabel}</b>, against your typical post from the 90 days before.
            </li>
            <li>The result shows when the test ends.</li>
          </ul>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={start.isPending}>
            Start test
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
