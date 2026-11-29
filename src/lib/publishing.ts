import type { PlannedDetails, PlannedFormat, PlannedPost } from '@/lib/api'

export const PLANNED_FORMAT_LABELS: Record<PlannedFormat, string> = {
  text: 'Text',
  image: 'Image',
  carousel: 'Carousel',
  video: 'Video',
  article: 'Article',
  poll: 'Poll',
}

/** How long a LinkedIn poll stays open */
export const DURATION_LABELS: Record<NonNullable<PlannedDetails['duration']>, string> = { '1d': '1 day', '3d': '3 days', '1w': '1 week', '2w': '2 weeks' }

/** Approved and its planned time has come (or it has none): someone should post it on LinkedIn now. */
export function dueNow(p: PlannedPost): boolean {
  return p.status === 'approved' && (!p.scheduled_at || new Date(p.scheduled_at).getTime() <= Date.now())
}

/** Waiting for the team: a draft to approve, or an approved post that is due. */
export function needsAction(p: PlannedPost): boolean {
  return p.status === 'draft' || dueNow(p)
}
