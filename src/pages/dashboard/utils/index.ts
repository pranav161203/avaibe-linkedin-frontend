import { uaeDate } from '@/lib/dates'

/** The date in UAE time, as a local Date at midnight (for week maths) */
export const uaeDay = (iso: string) => new Date(`${uaeDate(iso)}T00:00:00`)

export const WEEKS = 12
