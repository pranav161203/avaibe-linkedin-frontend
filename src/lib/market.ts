import type { MarketProfile } from '@/lib/api'

/** A company with no market yet (no company, or before the signed-in details load) */
export const NO_MARKET: MarketProfile = {
  company_name: '',
  target_countries: [],
  target_country_names: [],
  target_label: 'your target market',
  target_cities: [],
  target_industries: [],
  target_industry_labels: [],
  industry_keywords: [],
  location_keywords: [],
  holiday_countries: [],
  city_countries: {},
  time_zone: 'UTC',
  currency: 'USD',
  work_days: [0, 1, 2, 3, 4],
  posting_hours: { start: 8, end: 20 },
  topics: [],
}

/* The signed-in company's market profile, set by TimezoneProvider once the signed-in details load, for wording built
 * outside components (labels, suggestion text). Components read it with useMarket(). */
let current: MarketProfile = NO_MARKET

export function setMarket(p: MarketProfile | null | undefined) {
  current = p ?? NO_MARKET
}

/** "United Arab Emirates", "Saudi Arabia and Qatar" */
export const place = () => current.target_label

/** "Education", "Healthcare and Retail and e-commerce"; '' when the company targets every industry */
export const industries = () => current.target_industry_labels.join(' and ')

/** "education decision-makers in United Arab Emirates", or "decision-makers in Saudi Arabia" */
export const deciders = () => `${industries() ? `${industries().toLowerCase()} ` : ''}decision-makers in ${place()}`

/** Whether a LinkedIn location value ("Dubai, United Arab Emirates") is in the target market */
export const inTargetMarket = (location: string) => {
  const v = location.toLowerCase()
  return current.location_keywords.some((k) => hasPlace(v, k))
}

/** Whether a lower-case location value names a place as whole words ("oman" is in "muscat, oman", not "romania") */
export const hasPlace = (value: string, place: string) => {
  const at = value.indexOf(place)
  if (at < 0) return false
  const word = /[\p{L}\p{N}]/u
  // Every occurrence, until one stands as whole words
  for (let i = at; i >= 0; i = value.indexOf(place, i + 1)) {
    if (!word.test(value[i - 1] ?? ' ') && !word.test(value[i + place.length] ?? ' ')) return true
  }
  return false
}

/** Whether a LinkedIn industry ("Primary and Secondary Education") is a target industry; false when every industry is */
export const inTargetIndustry = (industry: string) => {
  const v = industry.toLowerCase()
  return current.industry_keywords.some((k) => v.includes(k))
}

/** The company's name, or "the company" */
export const companyName = () => current.company_name || 'the company'

/** The company's topics (the market profile), in order */
export const topicNames = () => current.topics.filter((t) => t.rule !== 'fallback').map((t) => t.name)

/** The whole profile, for code outside components */
export const market = () => current

/** "decision-makers in X" → "Decision-makers in X" */
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The target country a place listed without its country belongs to: "Riyadh" → "Saudi Arabia". With one target
 * country, any place in the target market is in it. Undefined when it can't be placed. */
export const homeCountry = (location: string) => {
  const v = location.toLowerCase()
  const city = Object.keys(current.city_countries).find((c) => v.includes(c))
  if (city) return current.city_countries[city]
  return current.target_country_names.length === 1 && inTargetMarket(location) ? current.target_country_names[0] : undefined
}

/** ["A"] → "A", ["A", "B"] → "A and B", ["A", "B", "C"] → "A, B and C" */
export const listWords = (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`)

/** Where each target country ranks among the countries listed, and which ones are missing: for the sentence under a
 * country breakdown ("United Arab Emirates is #2 and Saudi Arabia #5 of 12 countries. No visitors from Qatar…") */
export function marketRanks(countries: string[], noun: string): string {
  const found = current.target_country_names.map((n) => ({ n, i: countries.findIndex((c) => c.toLowerCase() === n.toLowerCase()) }))
  const ranked = found.filter((f) => f.i >= 0)
  const missing = found.filter((f) => f.i < 0).map((f) => f.n)
  const ranks = ranked.map((f, k) => (k === 0 ? `${f.n} is #${f.i + 1}` : `${f.n} #${f.i + 1}`))
  return [
    ranked.length ? `${listWords(ranks)} of ${countries.length} countries${ranked.some((f) => f.i >= 6) ? ' (added to the list above)' : ''}.` : '',
    missing.length ? `No ${noun} from ${listWords(missing)} in the LinkedIn data.` : '',
  ]
    .filter(Boolean)
    .join(' ')
}
