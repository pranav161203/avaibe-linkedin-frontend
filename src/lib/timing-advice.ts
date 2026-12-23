import { parseISO } from 'date-fns'
import type { CalendarData, CalendarItem, DateAdvice, MarketProfile } from '@/lib/api'
import { fmt12, zoneCity } from '@/lib/tz'

/** Whether a date is one of the company's work days (the server counts 0 = Monday; JavaScript 0 = Sunday) */
export const isWorkDay = (d: Date, workDays: number[]) => workDays.includes((d.getDay() + 6) % 7)

/** "10 AM-12 PM" → "10:00": the start of a posting slot, or null for "Outside ..." */
export function slotStart(slot: string): string | null {
  const m = /^(\d{1,2})(?: (AM|PM))?-\d{1,2} (AM|PM)$/.exec(slot)
  if (!m) return null
  const h = Number(m[1]) % 12 + ((m[2] ?? m[3]) === 'PM' ? 12 : 0)
  return `${String(h).padStart(2, '0')}:00`
}

export function dayAdvice(day: string, items: CalendarItem[], data: CalendarData, isPast: boolean, market: MarketProfile) {
  const d = parseISO(day)
  const zone = zoneCity(market.time_zone)
  const offDay = !isWorkDay(d, market.work_days)
  const holiday = items.find((i) => i.kind === 'holiday')
  const elsewhere = items.find((i) => i.kind === 'other_holiday')
  const ramadan = items.find((i) => i.kind === 'period' && i.title === 'Ramadan')
  const summer = items.find((i) => i.tag === 'summer')
  const t = data.timing
  const adv = t.ready ? t.days[day] : undefined
  const lines: { tone: 'quiet' | 'note' | 'good'; text: string }[] = []

  if (holiday) {
    lines.push({
      tone: 'quiet',
      text: `Public holiday in ${holiday.country} (${holiday.title}${holiday.status === 'expected' ? ', date expected' : ''}). Most decision-makers there are unavailable. Avoid business posts; a short greeting is appropriate.`,
    })
  } else if (offDay) {
    lines.push({ tone: 'quiet', text: 'Weekend: not one of your work days.' })
  }
  if (ramadan) {
    lines.push({
      tone: 'note',
      text: 'Ramadan: shorter working hours and later evening activity. The usual best time may not apply; consider testing an evening slot.',
    })
  }
  if (elsewhere) {
    lines.push({
      tone: 'note',
      text: `${elsewhere.title} in ${elsewhere.country}${elsewhere.note ? ` (${elsewhere.note.toLowerCase()})` : ''}. Early engagement may be lower if a large share of followers are there.`,
    })
  }
  if (summer && !holiday) {
    lines.push({ tone: 'note', text: `Summer in ${summer.country}. Compare results with other summer posts.` })
  }
  if (t.ready && adv) {
    for (const key of adv.labels) {
      const e = t.special[key]
      if (!e || e.posts === 0) continue
      const what = `${e.posts} past post${e.posts === 1 ? '' : 's'} on ${e.label.replace(/ \(.*\)$/, '')}`
      if (e.verdict === 'better' || e.verdict === 'worse') {
        lines.push({ tone: e.verdict === 'worse' ? 'quiet' : 'good', text: `Historical data: ${what} achieved ${e.lift.toFixed(2)}× a typical day (range ${e.low.toFixed(2)}–${e.high.toFixed(2)}×).` })
      } else if (e.verdict === 'no_clear_difference') {
        lines.push({ tone: 'note', text: `Historical data: ${what} performed in line with typical days.` })
      } else {
        lines.push({ tone: 'note', text: `Insufficient data: ${what}.` })
      }
    }
  }
  if (isPast) return lines.filter((l) => l.tone !== 'good')
  if (!t.ready) {
    lines.push({
      tone: 'note',
      text: `No posting times to learn from yet: LinkedIn's export has dates only, while posts synced from LinkedIn keep their time (${t.posts_used} of 20 needed). Until then, any time between ${fmt12(market.posting_hours.start, 0)} and ${fmt12(market.posting_hours.end, 0)} ${zone} is suitable; content has more impact than timing.`,
    })
  } else if (adv && !holiday && !offDay) {
    if (proven(data, adv)) {
      lines.push({ tone: 'good', text: `Recommended time: ${adv.best_slot} ${zone}, ${pct(adv.best_lift)} vs a typical slot. Supported by historical and recent post performance.` })
    } else {
      lines.push({
        tone: 'note',
        text: `No proven best time yet. Any time between ${fmt12(market.posting_hours.start, 0)} and ${fmt12(market.posting_hours.end, 0)} ${zone} is suitable; ${adv.best_slot} is slightly ahead but not yet proven. Content has more impact than timing.`,
      })
    }
    if (adv.test_slot) {
      lines.push({ tone: 'note', text: `Suggested test slot: ${adv.test_slot} (insufficient data on ${adv.weekday}s).` })
    }
  }
  return lines
}

/** Before the time model can run: two hours into the company's posting hours, a neutral first slot to try */
export const startingTime = (market: MarketProfile) => `${String(Math.min(market.posting_hours.start + 2, market.posting_hours.end - 1)).padStart(2, '0')}:00`

export const proven = (data: CalendarData, adv: DateAdvice) => data.timing.ready && data.timing.backtest.verdict === 'helps' && adv.clear
export const pct = (lift: number) => `${lift >= 1 ? '+' : '−'}${Math.round(Math.abs(lift - 1) * 100)}%`
