/** The choices of the market profile (Settings → General and Brand & audience, and adding a company). The server's
 * core/constants/markets.py holds the same keys and checks them; countries are in countries.ts. */
import { COUNTRIES } from './countries'

export const INDUSTRIES: { value: string; label: string }[] = [
  { value: 'education', label: 'Education' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'technology', label: 'Technology' },
  { value: 'financial_services', label: 'Financial services' },
  { value: 'real_estate', label: 'Real estate' },
  { value: 'retail', label: 'Retail and e-commerce' },
  { value: 'hospitality', label: 'Hospitality and travel' },
  { value: 'government', label: 'Government and public sector' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'logistics', label: 'Logistics and trading' },
  { value: 'energy', label: 'Energy' },
]

/** Every offered country's currency, plus the common ones for international deals (as the server's CURRENCIES) */
export const CURRENCIES = [...new Set([...COUNTRIES.map((c) => c.currency), 'USD', 'EUR', 'GBP'])].sort()

export const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.iso, label: c.name, hint: c.iso }))

/** Most target countries a company can set (as the server's MAX_TARGET_COUNTRIES): room for a whole region */
export const MAX_TARGET_COUNTRIES = 30
