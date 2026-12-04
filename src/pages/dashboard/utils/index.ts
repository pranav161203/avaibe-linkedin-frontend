import { companyDate } from '@/lib/dates'

/** The date in the company's time zone, as a local Date at midnight (for week maths) */
export const companyDay = (iso: string) => new Date(`${companyDate(iso)}T00:00:00`)

export const WEEKS = 12
