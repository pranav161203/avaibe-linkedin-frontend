import type { PlannedPost, PlannedStatus } from '@/lib/api'
import { dueNow, needsAction } from '@/lib/publishing'

export const STATUS: Record<PlannedStatus, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'bg-muted text-foreground border-border' },
  approved: { label: 'Approved', cls: 'bg-info/10 text-info-fg border-info/30' },
  published: { label: 'Posted', cls: 'bg-good/15 text-good-fg border-good/30' },
}

/** An approved post whose time has come */
export const DUE_BADGE = { label: 'Due: post on LinkedIn', cls: 'bg-warn/15 text-warn-fg border-warn/40' }

/** The app posts it by itself at its planned time */
export const SCHEDULED_BADGE = { label: 'Scheduled', cls: 'bg-info/10 text-info-fg border-info/30' }

export const STATUS_FILTERS: { value: string; label: string; test: (p: PlannedPost) => boolean }[] = [
  // The default: what still has to go out. Posted ones are kept apart so the queue stays short
  { value: 'all', label: 'To post', test: (p) => p.status !== 'published' },
  { value: 'action', label: 'Needs action', test: needsAction },
  { value: 'draft', label: 'Drafts', test: (p) => p.status === 'draft' },
  { value: 'due', label: 'Due to post', test: dueNow },
  { value: 'approved', label: 'Approved', test: (p) => p.status === 'approved' && !dueNow(p) },
  { value: 'published', label: 'Posted', test: (p) => p.status === 'published' },
]
