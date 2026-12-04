import { format } from 'date-fns'

/** A calendar date as "YYYY-MM-DD" (the format the API and the date pickers use) */
export const ymd = (d: Date) => format(d, 'yyyy-MM-dd')

export { companyDate, companyToday } from './tz'
