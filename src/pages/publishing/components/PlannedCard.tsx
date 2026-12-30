import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { CalendarClock, CheckCircle2, Copy, Crosshair, ExternalLink, Images, Link2, Pencil, Send, Trash2, Undo2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PostRef } from '@/components/common'
import { useTz } from '@/context/timezone'
import { getPlannedImageUrl, type PlannedPost, POST_GOALS } from '@/lib/api'
import { autoPosting, dueNow, PLANNED_FORMAT_LABELS, POST_NOW_FORMATS } from '@/lib/publishing'
import { PostNowDialog } from '@/components/PostNowDialog'
import { useCanPostNow, usePublishPlanned } from '@/hooks/linkedin'
import { ApproveDialog } from './ApproveDialog'
import { FormatSummary } from './FormatSummary'
import { MarkPostedDialog } from './MarkPostedDialog'
import { DUE_BADGE, SCHEDULED_BADGE, STATUS } from '../constants'
import { copyText } from '../utils'
import { useApprovePlannedPost, useDeletePlannedPost, useUnapprovePlannedPost } from '@/pages/publishing/queries'

export function PlannedCard({
  p,
  accountId,
  accountName,
  showFormat,
  onEdit,
}: {
  p: PlannedPost
  accountId: number
  accountName: string
  showFormat: boolean
  onEdit: () => void
}) {
  const tz = useTz()
  const [reviewing, setReviewing] = useState(false)
  const [markPosted, setMarkPosted] = useState(false)
  const [posting, setPosting] = useState(false)
  const publish = usePublishPlanned(accountId)
  const postNow = useCanPostNow(accountId) && POST_NOW_FORMATS.includes(p.format)
  const approve = useApprovePlannedPost(accountId, p.id)
  const unapprove = useUnapprovePlannedPost(accountId, p.id)
  const remove = useDeletePlannedPost(accountId, p.id)
  const due = dueNow(p)
  const badge = due ? DUE_BADGE : autoPosting(p) ? SCHEDULED_BADGE : STATUS[p.status]

  const onApprove = (now: boolean, auto: boolean) =>
    approve.mutate({ now, auto }, {
      onSuccess: () => {
        setReviewing(false)
        const when = p.scheduled_at ? `${tz.weekday(p.scheduled_at)} ${tz.dual(p.scheduled_at)}` : ''
        if (now) {
          copyText(p.caption)
          toast.success('Text copied. After posting on LinkedIn, select Mark as posted.', { duration: 8000 })
        } else if (auto) toast.success(`Scheduled. The app posts it on LinkedIn at ${when}.`, { duration: 8000 })
        else toast.success(`Approved for ${when}. A reminder will appear then.`, { duration: 8000 })
      },
      onError: (e) => toast.error(e.message),
    })

  return (
    <div className="rounded-[1.8rem] bg-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm">
          <PostRef id={p.ref} />
          {showFormat && <Badge variant="outline">{PLANNED_FORMAT_LABELS[p.format]}</Badge>}
          <Badge variant="outline" className={badge.cls}>
            {badge.label}
          </Badge>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <CalendarClock className="size-4" />
            {p.status === 'published' && p.published_at
              ? `Posted ${tz.weekday(p.published_at)} ${tz.dual(p.published_at)}`
              : p.scheduled_at
                ? `${tz.weekday(p.scheduled_at)} ${tz.dual(p.scheduled_at)} · slot ${p.scheduled_slot_local}`
                : 'No date planned'}
          </span>
          {p.goal && <Badge variant="secondary">{POST_GOALS.find((g) => g.value === p.goal)?.label}</Badge>}
          {p.target_geos.length > 0 && (
            <Badge variant="outline" className="max-w-full" title={`Shown in the feed only to followers in ${p.target_geos.map((t) => t.name).join(', ')}`}>
              <Crosshair />
              <span className="truncate">
                {p.target_geos.length === 1 ? `Followers in ${p.target_geos[0].name}` : `Followers in ${p.target_geos.length} countries`}
              </span>
            </Badge>
          )}
          {p.topic && (
            <Badge variant="secondary" className="max-w-full" title={p.topic}>
              <span className="truncate">{p.topic}</span>
            </Badge>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-1.5 sm:max-w-[55%] sm:justify-end">
          {p.status !== 'published' && (
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Pencil /> Edit
            </Button>
          )}
          {p.status === 'draft' && (
            <Button size="sm" onClick={() => setReviewing(true)} disabled={approve.isPending}>
              <CheckCircle2 /> Approve
            </Button>
          )}
          {p.status === 'approved' && (
            <>
              {!due && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={unapprove.isPending}
                  onClick={() => unapprove.mutate(undefined, { onError: (e) => toast.error(e.message) })}
                >
                  <Undo2 /> Withdraw approval
                </Button>
              )}
              {postNow ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => setMarkPosted(true)}>
                    <Link2 /> Mark as posted
                  </Button>
                  <Button size="sm" onClick={() => setPosting(true)}>
                    <Send /> Post now
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" variant="outline" onClick={() => copyText(p.caption)}>
                    <Copy /> Copy text
                  </Button>
                  <Button size="sm" onClick={() => setMarkPosted(true)}>
                    <Link2 /> Mark as posted
                  </Button>
                </>
              )}
            </>
          )}
          {p.status === 'published' && (
            <>
              {p.post_id && (
                <Link to={`/posts/${p.post_id}`} className="inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-xs hover:bg-muted">
                  View tracking
                </Link>
              )}
              {p.linkedin_urn && (
                <a
                  href={`https://www.linkedin.com/feed/update/${p.linkedin_urn}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-xs hover:bg-muted"
                >
                  On LinkedIn <ExternalLink className="size-3" />
                </a>
              )}
            </>
          )}
          {p.status !== 'published' && (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Delete"
              disabled={remove.isPending}
              onClick={() => remove.mutate(undefined, { onSuccess: () => toast.success('Post deleted'), onError: (e) => toast.error(e.message) })}
            >
              <Trash2 />
            </Button>
          )}
        </div>
      </div>

      {p.status === 'approved' && p.publish_error && (
        <p className="mt-3 rounded-xl bg-bad/10 px-3 py-2 text-xs text-bad-fg">Not posted automatically: {p.publish_error}</p>
      )}

      <div className="mt-3 flex gap-4">
        {p.images.length > 0 && (
          <div className="relative size-24 shrink-0">
            <img src={getPlannedImageUrl(p.id, p.images[0].id)} alt={p.images[0].alt ?? ''} className="size-full rounded-md object-cover ring-1 ring-foreground/10" />
            {p.images.length > 1 && (
              <span className="absolute right-1 bottom-1 inline-flex items-center gap-1 rounded-md bg-background/90 px-1.5 text-xs font-medium tabular-nums" title={`${p.images.length} images`}>
                <Images className="size-3" /> {p.images.length}
              </span>
            )}
          </div>
        )}
        <p className="line-clamp-5 text-sm whitespace-pre-wrap">{p.caption}</p>
      </div>
      <FormatSummary p={p} />

      {markPosted && <MarkPostedDialog p={p} accountId={accountId} onClose={() => setMarkPosted(false)} />}
      <PostNowDialog
        open={posting}
        pageName={accountName}
        busy={publish.isPending}
        onClose={() => setPosting(false)}
        onConfirm={() =>
          publish.mutate(p.id, {
            onSuccess: () => {
              setPosting(false)
              toast.success('Posted on LinkedIn. Its numbers appear in Data after the next sync.')
            },
            onError: (e) => {
              setPosting(false)
              toast.error(e.message, { duration: 10000 })
            },
          })
        }
      />

      <ApproveDialog
        open={reviewing}
        onClose={() => setReviewing(false)}
        p={p}
        accountName={accountName}
        busy={approve.isPending}
        canAuto={postNow}
        onEdit={() => {
          setReviewing(false)
          onEdit()
        }}
        onApprove={onApprove}
      />
    </div>
  )
}
