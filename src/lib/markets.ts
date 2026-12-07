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

export const CURRENCIES = ['AED', 'AUD', 'BDT', 'BHD', 'CAD', 'EGP', 'EUR', 'GBP', 'INR', 'JOD', 'KWD', 'LBP', 'LKR', 'NPR', 'OMR', 'PHP', 'PKR', 'QAR', 'SAR', 'SGD', 'USD']

export const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.iso, label: c.name, hint: c.iso }))
