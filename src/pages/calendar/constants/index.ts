import type { CalendarKind, PlannedFormat } from '@/lib/api'

export type Layer = 'ours' | 'planned' | CalendarKind | 'hints'

export const KIND_META: Record<CalendarKind, { label: string; color: string }> = {
  holiday: { label: 'Public holidays', color: 'var(--cal-holiday)' },
  other_holiday: { label: 'Holidays elsewhere', color: 'var(--cal-other)' },
  period: { label: 'Special periods', color: 'var(--cal-period)' },
  event: { label: 'Industry events', color: 'var(--cal-event)' },
  awareness: { label: 'Awareness days', color: 'var(--cal-aware)' },
  business: { label: 'Business dates', color: 'var(--cal-biz)' },
}

export const KINDS = Object.keys(KIND_META) as CalendarKind[]

export const ALL_LAYERS: Layer[] = ['ours', 'planned', ...KINDS, 'hints']

export const STORE = 'calendar.hidden'

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export type Idea = { title: string; why: string; format: PlannedFormat; topic: string }
