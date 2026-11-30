import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { CountryPicker } from '@/components/CountryPicker'
import { DatePicker } from '@/components/DatePicker'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { Gender, PersonalDetailsInput } from '@/lib/api'
import { COUNTRIES } from '@/lib/countries'
import { isName } from '@/lib/validation'
import { Field } from '@/components/FormField'

/** The personal details asked on sign-up (also when joining by invitation): name, date of birth, gender and mobile
 * number. Email and password are added by the page, below these. */

export type PersonalDetails = Omit<PersonalDetailsInput, 'date_of_birth' | 'phone' | 'gender'> & {
  day: string
  month: string
  year: string
  gender: Gender | ''
  /** ISO country of the dialling code, e.g. "AE" */
  country: string
  /** The number without the country code */
  phone: string
}

export type DetailsField = 'first_name' | 'last_name' | 'dob' | 'gender' | 'phone'
export type DetailsErrors = Partial<Record<DetailsField, string>>

export const EMPTY_DETAILS: PersonalDetails = { first_name: '', last_name: '', day: '', month: '', year: '', gender: '', gender_custom: '', country: 'AE', phone: '' }

const MIN_AGE = 16 // the server checks the same
const GENDERS: { value: Gender; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'custom', label: 'Custom' },
]

const pad = (n: string) => n.padStart(2, '0')

/** "YYYY-MM-DD" of the date of birth of someone turning `years` old today */
function dobLimit(years: number) {
  const t = new Date()
  return `${t.getFullYear() - years}-${pad(String(t.getMonth() + 1))}-${pad(String(t.getDate()))}`
}

/** What the API expects, or the field to point at and what's wrong with it. */
export function detailsToInput(d: PersonalDetails): { input: PersonalDetailsInput; errors?: undefined } | { input?: undefined; errors: DetailsErrors } {
  const errors: DetailsErrors = {}
  const nameRule = 'Use letters only.'
  if (!d.first_name.trim()) errors.first_name = 'Enter your first name.'
  else if (!isName(d.first_name)) errors.first_name = nameRule
  if (!d.last_name.trim()) errors.last_name = 'Enter your surname.'
  else if (!isName(d.last_name)) errors.last_name = nameRule
  if (!d.day || !d.month || !d.year) errors.dob = 'Select your date of birth.'
  if (!d.gender) errors.gender = 'Select your gender.'
  const code = COUNTRIES.find((c) => c.iso === d.country)?.code ?? '971'
  const raw = d.phone.trim()
  const all = raw.replace(/\D/g, '')
  // Already international ("+971 50…", "00971 50…", or "971 50…" with the selected code): keep it as typed.
  // Otherwise it's a local number: drop the trunk 0 and add the selected country code.
  const international = raw.startsWith('+') || raw.startsWith('00') || (all.startsWith(code) && all.length - code.length >= 8)
  const digits = international ? all.replace(/^00/, '') : all.replace(/^0+/, '')
  const phone = international ? `+${digits}` : `+${code}${digits}`
  if (!digits) errors.phone = 'Enter your mobile number.'
  else if (!/^\+[1-9]\d{7,14}$/.test(phone)) errors.phone = 'Check your mobile number.'
  if (Object.keys(errors).length) return { errors }
  return {
    input: {
      first_name: d.first_name.trim(),
      last_name: d.last_name.trim(),
      date_of_birth: `${d.year}-${pad(d.month)}-${pad(d.day)}`,
      gender: d.gender as Gender,
      gender_custom: d.gender === 'custom' ? d.gender_custom.trim() : '',
      phone,
    },
  }
}

export function PersonalDetailsFields({
  value,
  onChange,
  errors = {},
  autoFocus,
}: {
  value: PersonalDetails
  onChange: (v: PersonalDetails, changed: DetailsField) => void
  errors?: DetailsErrors
  autoFocus?: boolean
}) {
  const set = <K extends keyof PersonalDetails>(k: K, v: PersonalDetails[K], field: DetailsField) => onChange({ ...value, [k]: v }, field)

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" htmlFor="first_name" error={errors.first_name}>
          <Input id="first_name" autoComplete="given-name" autoFocus={autoFocus} aria-invalid={!!errors.first_name} className="h-11 bg-card" value={value.first_name} onChange={(e) => set('first_name', e.target.value, 'first_name')} />
        </Field>
        <Field label="Surname" htmlFor="last_name" error={errors.last_name}>
          <Input id="last_name" autoComplete="family-name" aria-invalid={!!errors.last_name} className="h-11 bg-card" value={value.last_name} onChange={(e) => set('last_name', e.target.value, 'last_name')} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Date of birth" htmlFor="dob" error={errors.dob}>
          <DatePicker
            id="dob"
            value={value.year ? `${value.year}-${pad(value.month)}-${pad(value.day)}` : ''}
            min={dobLimit(100)}
            max={dobLimit(MIN_AGE)}
            defaultMonth={dobLimit(30)}
            invalid={!!errors.dob}
            className="h-11 gap-2.5 bg-card px-4 dark:bg-card"
            onChange={(ymd) => {
              const [year, month, day] = ymd.split('-')
              onChange({ ...value, year, month: String(Number(month)), day: String(Number(day)) }, 'dob')
            }}
          />
        </Field>
        <Field label="Gender" htmlFor="gender" error={errors.gender}>
          <GenderField value={value.gender} invalid={!!errors.gender} onPick={(g) => set('gender', g, 'gender')} />
        </Field>
      </div>
      {value.gender === 'custom' && (
        <Input
          aria-label="Your gender (optional)"
          placeholder="Your gender (optional)"
          maxLength={50}
          className="-mt-2 h-11 bg-card"
          value={value.gender_custom}
          onChange={(e) => set('gender_custom', e.target.value, 'gender')}
        />
      )}

      <Field label="Mobile number" htmlFor="phone" error={errors.phone}>
        <div
          className={cn(
            'flex h-11 min-w-0 items-stretch rounded-full border border-input bg-card transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
            errors.phone && 'border-destructive ring-3 ring-destructive/20',
          )}
        >
          <CountryPicker variant="dial" value={value.country} onChange={(iso) => set('country', iso, 'phone')} />
          <span aria-hidden className="my-2.5 w-px shrink-0 bg-border" />
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={value.country === 'AE' ? '50 123 4567' : 'Mobile number'}
            aria-invalid={!!errors.phone}
            className="min-w-0 flex-1 rounded-r-full bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
            value={value.phone}
            onChange={(e) => set('phone', e.target.value, 'phone')}
          />
        </div>
      </Field>
    </>
  )
}

/** The look of a field that opens a list or calendar: the same pill as the text fields. */
function triggerClass(invalid: boolean) {
  return cn(
    'flex h-11 w-full items-center gap-2.5 rounded-full border border-input bg-card px-4 text-left text-sm transition-colors outline-none select-none hover:border-foreground/25',
    'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[popup-open]:border-ring data-[popup-open]:ring-3 data-[popup-open]:ring-ring/50',
    invalid && 'border-destructive ring-3 ring-destructive/20',
  )
}

/** Gender as a dropdown: Female, Male or Custom (Custom opens a box for their own wording). */
function GenderField({ value, invalid, onPick }: { value: Gender | ''; invalid: boolean; onPick: (g: Gender) => void }) {
  const [open, setOpen] = useState(false)
  const current = GENDERS.find((g) => g.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<button id="gender" type="button" aria-invalid={invalid} className={triggerClass(invalid)} />}>
        <span className={cn('min-w-0 flex-1 truncate', !current && 'text-muted-foreground')}>{current?.label ?? 'Select'}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--anchor-width) min-w-40 p-1.5">
        <ul role="listbox" aria-label="Gender">
          {GENDERS.map((g) => {
            const on = g.value === value
            return (
              <li key={g.value} role="option" aria-selected={on}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(g.value)
                    setOpen(false)
                  }}
                  className={cn('flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted', on && 'font-medium')}
                >
                  <span className="flex-1">{g.label}</span>
                  <Check className={cn('size-4 text-primary', !on && 'invisible')} />
                </button>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
