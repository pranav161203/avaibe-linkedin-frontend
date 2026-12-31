import type { PlannedDetails, PlannedFormat, PlannedPost, TargetField, TargetOptions } from '@/lib/api'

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

/** Formats the app posts itself (Post now); carousels and videos are posted by hand, then marked as posted */
/** The kinds of audience a post can target, as the server's TARGET_KINDS: any value of one kind, and every kind chosen */
export const TARGET_KINDS: { field: TargetField; options: Exclude<keyof TargetOptions, 'followers'>; label: string }[] = [
  { field: 'target_geos', options: 'geos', label: 'Countries' },
  { field: 'target_industries', options: 'industries', label: 'Industries' },
  { field: 'target_seniorities', options: 'seniorities', label: 'Seniority' },
]

/** A targeted post's audience in words, e.g. "United Arab Emirates · Senior, Manager"; '' for everyone */
export const targetWords = (p: PlannedPost) =>
  TARGET_KINDS.map((k) => p[k.field].map((t) => t.name).join(', '))
    .filter(Boolean)
    .join(' · ')

export const POST_NOW_FORMATS: PlannedFormat[] = ['text', 'image', 'article', 'poll']

/** Approved and its planned time has come (or it has none): someone should post it on LinkedIn now. A scheduled post
 * is the app's job until shortly after its time; if it is still here then, the team has to act. */
export function dueNow(p: PlannedPost): boolean {
  if (p.status !== 'approved') return false
  if (p.auto_publish && p.auto_publish_until && new Date(p.auto_publish_until).getTime() > Date.now()) return false
  return !p.scheduled_at || new Date(p.scheduled_at).getTime() <= Date.now()
}

/** The app will post it by itself at its planned time */
export const autoPosting = (p: PlannedPost) => p.status === 'approved' && p.auto_publish && !dueNow(p)

/** Waiting for the team: a draft to approve, or an approved post that is due. */
export function needsAction(p: PlannedPost): boolean {
  return p.status === 'draft' || dueNow(p)
}
