import { useState, type FormEvent, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { CountryPicker } from '@/components/CountryPicker'
import { SearchSelect } from '@/components/SearchSelect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Company } from '@/lib/api'
import { useCreateMyCompany } from '@/pages/settings/queries'
import { Field, FormError } from '@/components/FormField'
import { LinkedInPageInput } from '@/components/LinkedInPageInput'
import { linkedInPageUrl } from '@/lib/linkedin'
import { COUNTRY_OPTIONS, INDUSTRIES } from '@/lib/markets'

const optional = <span className="text-xs text-muted-foreground">Optional</span>

/**
 * Add your company: sign-up page 2, or "Add company" in the app later. The person becomes its owner.
 * One company per person, so this only shows while they have none. The LinkedIn page, when given, becomes the
 * company's first tracked page.
 * secondary: a button shown beside the main one (sign-up's "Skip for now").
 */
export function AddCompanyForm({ onCreated, secondary, submitLabel = 'Add company' }: { onCreated: (c: Company) => void; secondary?: ReactNode; submitLabel?: string }) {
  const [name, setName] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [website, setWebsite] = useState('')
  const [industry, setIndustry] = useState('')
  const [country, setCountry] = useState('AE')
  const [targetCountries, setTargetCountries] = useState<string[]>([])
  const [targetIndustries, setTargetIndustries] = useState<string[]>([])
  const [errors, setErrors] = useState<{ name?: string; linkedin?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const create = useCreateMyCompany()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (name.trim().length < 2) next.name = 'Enter your company name.'
    const linkedinUrl = linkedInPageUrl(linkedin)
    if (linkedinUrl === null) next.linkedin = 'Enter your company’s LinkedIn page.'
    else if (linkedinUrl === false) next.linkedin = 'Enter the name from your LinkedIn page link, for example avaibe.'
    setErrors(next)
    if (Object.keys(next).length || !linkedinUrl) return
    let site = website.trim()
    if (site && !/^https?:\/\//i.test(site)) site = `https://${site}`
    setServerError(null)
    create.mutate(
      {
        name: name.trim(),
        linkedin_url: linkedinUrl,
        website: site || null,
        industry: industry.trim() || null,
        country,
        target_countries: targetCountries,
        target_industries: targetIndustries,
      },
      { onSuccess: onCreated, onError: (e) => setServerError(e.message) },
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="Company name" htmlFor="company_name" error={errors.name}>
        <Input
          id="company_name"
          autoComplete="organization"
          autoFocus
          aria-invalid={!!errors.name}
          className="h-11 bg-card"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setErrors((x) => ({ ...x, name: undefined }))
            setServerError(null)
          }}
        />
      </Field>

      <Field label="LinkedIn company page" htmlFor="company_linkedin" error={errors.linkedin}>
        <LinkedInPageInput
          id="company_linkedin"
          value={linkedin}
          invalid={!!errors.linkedin}
          onChange={(v) => {
            setLinkedin(v)
            setErrors((x) => ({ ...x, linkedin: undefined }))
            setServerError(null)
          }}
        />
      </Field>

      <Field label="Website" htmlFor="company_website" aside={optional}>
        <Input id="company_website" autoComplete="url" placeholder="company.com" className="h-11 bg-card" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Industry" htmlFor="company_industry" aside={optional}>
          <Input id="company_industry" placeholder="e.g. Education" className="h-11 bg-card" value={industry} onChange={(e) => setIndustry(e.target.value)} />
        </Field>
        <Field label="Country" htmlFor="company_country">
          <CountryPicker id="company_country" value={country} onChange={setCountry} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Countries you sell to" htmlFor="company_targets" aside={optional}>
          <SearchSelect multiple id="company_targets" options={COUNTRY_OPTIONS} value={targetCountries} onChange={setTargetCountries} placeholder="Same as your country" searchLabel="Search country" />
        </Field>
        <Field label="Industries you sell to" htmlFor="company_target_industries" aside={optional}>
          <SearchSelect multiple id="company_target_industries" options={INDUSTRIES} value={targetIndustries} onChange={setTargetIndustries} placeholder="All industries" searchLabel="Search industry" />
        </Field>
      </div>

      {serverError && <FormError>{serverError}</FormError>}
      <div className={secondary ? 'grid grid-cols-2 gap-3' : undefined}>
        {secondary}
        <Button type="submit" className="h-11 w-full text-[15px]" disabled={create.isPending}>
          {create.isPending && <Loader2 className="animate-spin" />} {submitLabel}
        </Button>
      </div>
    </form>
  )
}
