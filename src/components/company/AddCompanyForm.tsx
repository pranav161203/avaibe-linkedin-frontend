import { useState, type FormEvent, type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { CountryPicker } from '@/components/country-picker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createMyCompany, type Company } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Field, FormError } from '@/pages/auth/components/AuthShell'

const optional = <span className="text-xs text-muted-foreground">Optional</span>

const LINK = /linkedin\.com\/company\/([^/?#\s]+)/i

/** "https://www.linkedin.com/company/avaibe/?x=1", "linkedin.com/company/avaibe" or "avaibe/" -> "avaibe" */
function pageName(v: string) {
  const m = v.match(LINK)
  return (m ? m[1] : v).trim().replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '')
}

/**
 * Add your company: sign-up page 2, or "Add company" in the app later. The person becomes its owner.
 * One company per person, so this only shows while they have none. The LinkedIn page, when given, becomes the
 * company's first tracked page.
 * secondary: a button shown beside the main one (sign-up's "Skip for now").
 */
export function AddCompanyForm({ onCreated, secondary, submitLabel = 'Add company' }: { onCreated: (c: Company) => void; secondary?: ReactNode; submitLabel?: string }) {
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [website, setWebsite] = useState('')
  const [industry, setIndustry] = useState('')
  const [country, setCountry] = useState('AE')
  const [errors, setErrors] = useState<{ name?: string; linkedin?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const create = useMutation({
    mutationFn: createMyCompany,
    // Everything depends on the company: who you are (now its owner), accounts, team, settings
    onSuccess: async (c) => {
      await qc.invalidateQueries()
      onCreated(c)
    },
    onError: (e) => setServerError(e.message),
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (name.trim().length < 2) next.name = 'Enter your company name.'
    const page = pageName(linkedin)
    if (page && !/^[A-Za-z0-9\-_%.]+$/.test(page)) next.linkedin = 'Enter the name from your LinkedIn page link, for example avaibe.'
    setErrors(next)
    if (Object.keys(next).length) return
    let site = website.trim()
    if (site && !/^https?:\/\//i.test(site)) site = `https://${site}`
    setServerError(null)
    create.mutate({
      name: name.trim(),
      linkedin_url: page ? `https://www.linkedin.com/company/${page}/` : null,
      website: site || null,
      industry: industry.trim() || null,
      country,
    })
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

      <Field label="LinkedIn company page" htmlFor="company_linkedin" aside={optional} error={errors.linkedin}>
        <div
          className={cn(
            'flex h-11 min-w-0 items-center rounded-full border border-input bg-card pl-4 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
            errors.linkedin && 'border-destructive ring-3 ring-destructive/20',
          )}
        >
          <span className="shrink-0 text-sm text-muted-foreground select-none">linkedin.com/company/</span>
          <input
            id="company_linkedin"
            autoComplete="off"
            spellCheck={false}
            placeholder="your-company"
            aria-invalid={!!errors.linkedin}
            className="h-full min-w-0 flex-1 rounded-r-full bg-transparent pr-4 text-sm outline-none placeholder:text-muted-foreground"
            value={linkedin}
            onChange={(e) => {
              // A pasted (or fully typed) link keeps only the page name; anything else is kept as typed until saving
              setLinkedin(LINK.test(e.target.value) ? pageName(e.target.value) : e.target.value)
              setErrors((x) => ({ ...x, linkedin: undefined }))
              setServerError(null)
            }}
          />
        </div>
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
