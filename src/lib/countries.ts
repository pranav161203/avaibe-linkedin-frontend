/** Countries with their ISO code and dialling code, used by the phone number and company country pickers. */

/** Dialling codes: the Gulf first, then other common countries */
export const COUNTRIES: { iso: string; name: string; code: string }[] = [
  { iso: 'AE', name: 'United Arab Emirates', code: '971' },
  { iso: 'SA', name: 'Saudi Arabia', code: '966' },
  { iso: 'QA', name: 'Qatar', code: '974' },
  { iso: 'KW', name: 'Kuwait', code: '965' },
  { iso: 'BH', name: 'Bahrain', code: '973' },
  { iso: 'OM', name: 'Oman', code: '968' },
  { iso: 'IN', name: 'India', code: '91' },
  { iso: 'PK', name: 'Pakistan', code: '92' },
  { iso: 'BD', name: 'Bangladesh', code: '880' },
  { iso: 'LK', name: 'Sri Lanka', code: '94' },
  { iso: 'NP', name: 'Nepal', code: '977' },
  { iso: 'PH', name: 'Philippines', code: '63' },
  { iso: 'EG', name: 'Egypt', code: '20' },
  { iso: 'JO', name: 'Jordan', code: '962' },
  { iso: 'LB', name: 'Lebanon', code: '961' },
  { iso: 'GB', name: 'United Kingdom', code: '44' },
  { iso: 'US', name: 'United States', code: '1' },
  { iso: 'CA', name: 'Canada', code: '1' },
  { iso: 'DE', name: 'Germany', code: '49' },
  { iso: 'FR', name: 'France', code: '33' },
  { iso: 'AU', name: 'Australia', code: '61' },
  { iso: 'SG', name: 'Singapore', code: '65' },
]
export const GULF = 6 // the first six rows, shown as their own group

/** Groups of countries offered as one choice ("add the GCC") and totalled together in country breakdowns */
export const REGIONS: { name: string; countries: string[] }[] = [{ name: 'GCC', countries: COUNTRIES.slice(0, GULF).map((c) => c.name) }]
