import type { SegmentSettings } from '@/lib/api'

export const TABS = ['general', 'team', 'brand', 'performance', 'linkedin', 'claude'] as const

/** 0 = Monday ... 6 = Sunday, as the server stores work days */
export const WEEKDAYS = [
  { value: 0, label: 'Mon' },
  { value: 1, label: 'Tue' },
  { value: 2, label: 'Wed' },
  { value: 3, label: 'Thu' },
  { value: 4, label: 'Fri' },
  { value: 5, label: 'Sat' },
  { value: 6, label: 'Sun' },
]

export const SEGMENT_FIELDS: { key: keyof SegmentSettings; label: string; hint: string }[] = [
  { key: 'decision_seniority', label: 'Decision-makers: seniority', hint: 'LinkedIn seniority levels that count as decision-makers.' },
  { key: 'decision_titles', label: 'Decision-makers: job titles', hint: 'Used when a post has no seniority data.' },
  { key: 'tech_functions', label: 'Technology professionals', hint: 'LinkedIn job functions.' },
  { key: 'partner_functions', label: 'Potential partners', hint: 'LinkedIn job functions.' },
]
