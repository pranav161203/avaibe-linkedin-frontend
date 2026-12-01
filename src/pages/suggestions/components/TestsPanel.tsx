import { useState } from 'react'
import { toast } from 'sonner'
import { ChevronDown, ChevronRight, FlaskConical, Link2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/context/auth'
import type { Experiment } from '@/lib/api'
import { fmtNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { TEST_STATUS } from '../constants'
import { useDeleteExperiment, useGetExperiments, useSetExperimentPosts, useStopExperiment } from '../queries'
import { liftText, shortDate } from '../utils'

/** The page's tests: running ones first, finished ones folded away */
export function TestsPanel({ accountId }: { accountId: number }) {
  const { data: tests } = useGetExperiments(accountId)
  const [showFinished, setShowFinished] = useState(false)
  if (!tests?.length) return null
  const running = tests.filter((t) => t.status === 'running')
  const finished = tests.filter((t) => t.status !== 'running')

  return (
    <section className="space-y-2">
      <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        <FlaskConical className="size-3.5" /> Tests
      </h2>
      {running.map((t) => (
        <TestCard key={t.id} test={t} accountId={accountId} />
      ))}
      {finished.length > 0 && (
        <>
          <Button size="sm" variant="ghost" onClick={() => setShowFinished((v) => !v)} className="text-muted-foreground">
            {showFinished ? <ChevronDown /> : <ChevronRight />} Finished tests ({finished.length})
          </Button>
          {showFinished && finished.map((t) => <TestCard key={t.id} test={t} accountId={accountId} />)}
        </>
      )}
    </section>
  )
}

function outcome(t: Experiment): string {
  const r = t.result
  if (t.baseline === null) return 'No typical post to compare with: no measured posts in the 90 days before the start.'
  const running = t.status === 'running'
  const waiting = r.posts - r.measured
  if (r.measured === 0) {
    if (!running) return 'No measured posts.'
    return r.posts === 0 ? `Link the posts you publish for this test (at least ${t.min_posts}).` : `Waiting for the ${t.checkpoint} figures of the linked posts.`
  }
  const vs = `median ${fmtNumber(r.median)} vs typical ${fmtNumber(t.baseline)} ${t.metric_label} (${liftText(r.lift)})`
  const n = `${r.measured} post${r.measured === 1 ? '' : 's'} measured at ${t.checkpoint}`
  return `${running ? 'So far: ' : ''}${vs} · ${n}${running && waiting > 0 ? `, ${waiting} waiting for figures` : ''}`
}

function TestCard({ test: t, accountId }: { test: Experiment; accountId: number }) {
  const auth = useAuth()
  const [linking, setLinking] = useState(false)
  const [confirmStop, setConfirmStop] = useState(false)
  const stop = useStopExperiment(accountId)
  const remove = useDeleteExperiment(accountId)
  const running = t.status === 'running'
  const st = TEST_STATUS[t.status]
  const waiting = running && t.result.measured < t.min_posts

  return (
    <Card className={cn('p-3.5 pl-4', !running && 'opacity-80')}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="leading-snug font-medium">{t.title}</div>
          <div className="mt-0.5 text-sm text-muted-foreground">{outcome(t)}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className={st.cls}>
              {st.label}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {shortDate(t.started_at)} – {shortDate(t.ends_on)} · {t.post_ids.length} linked post{t.post_ids.length === 1 ? '' : 's'}
              {waiting && t.post_ids.length > 0 && ` (${t.min_posts} measured needed)`}
            </span>
          </div>
        </div>
        {auth.can('admin') && (
          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5">
            {running ? (
              <>
                <Button size="sm" variant="outline" onClick={() => setLinking(true)}>
                  <Link2 /> Link posts
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmStop(true)}>
                  Stop
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                disabled={remove.isPending}
                onClick={() => remove.mutate(t.id, { onSuccess: () => toast.success('Test removed'), onError: (e) => toast.error(e.message) })}
              >
                Remove
              </Button>
            )}
          </div>
        )}
      </div>

      {linking && <LinkPostsDialog test={t} accountId={accountId} onClose={() => setLinking(false)} />}
      {confirmStop && (
        <Dialog open onOpenChange={(o) => !o && setConfirmStop(false)}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Stop this test?</DialogTitle>
              <DialogDescription>It ends now without a result. The numbers so far are kept.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmStop(false)}>
                Cancel
              </Button>
              <Button
                disabled={stop.isPending}
                onClick={() =>
                  stop.mutate(t.id, {
                    onSuccess: () => {
                      toast.success('Test stopped')
                      setConfirmStop(false)
                    },
                    onError: (e) => toast.error(e.message),
                  })
                }
              >
                Stop test
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  )
}

/** Pick the posts made for a test: the page's posts published since it started */
function LinkPostsDialog({ test: t, accountId, onClose }: { test: Experiment; accountId: number; onClose: () => void }) {
  const [picked, setPicked] = useState(() => new Set(t.post_ids))
  const save = useSetExperimentPosts(accountId)
  const toggle = (id: number) =>
    setPicked((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Link posts</DialogTitle>
          <DialogDescription>{t.title}</DialogDescription>
        </DialogHeader>
        {t.candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No posts published since {shortDate(t.started_at)} yet.</p>
        ) : (
          <div className="max-h-80 space-y-1 overflow-y-auto">
            {t.candidates.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-start gap-3 rounded-md p-2 hover:bg-accent">
                <Checkbox checked={picked.has(p.id)} onChange={() => toggle(p.id)} className="mt-0.5" />
                <span className="min-w-0 text-sm">
                  <span className="font-medium">
                    {p.ref ?? 'Post'} · {shortDate(p.published_at)} · <span className="capitalize">{p.format}</span>
                    {p.topic && ` · ${p.topic}`}
                  </span>
                  {p.caption && <span className="mt-0.5 line-clamp-2 block text-muted-foreground">{p.caption}</span>}
                </span>
              </label>
            ))}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={save.isPending || t.candidates.length === 0}
            onClick={() =>
              save.mutate(
                { id: t.id, postIds: [...picked] },
                {
                  onSuccess: () => {
                    toast.success('Posts linked')
                    onClose()
                  },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
