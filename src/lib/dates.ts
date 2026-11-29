import { format } from 'date-fns'

/** A calendar date as "YYYY-MM-DD" (the format the API and the date pickers use) */
export const ymd = (d: Date) => format(d, 'yyyy-MM-dd')

/** The date of a moment in UAE time, as "YYYY-MM-DD" (the app reports in UAE time) */
export const uaeDate = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date(iso))

/** Today in the UAE, as "YYYY-MM-DD" */
export const todayUae = () => uaeDate(new Date().toISOString())
