import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Landmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Section } from '@/components/common'
import { CountryPicker } from '@/components/country-picker'
import { useAuth } from '@/context/auth'
import type { Company } from '@/lib/api'
import { useGetMyCompany, useUpdateMyCompany } from '@/pages/settings/queries'

/** "company.com" -> "https://company.com"; empty -> null */
function withScheme(v: string) {
  const t = v.trim()
  return t ? (/^https?:\/\//i.test(t) ? t : `https://${t}`) : null
}

/** The company's own details. Everyone sees them; only the owner changes them. */
export function CompanyDetails() {
  const { data } = useGetMyCompany()
  return (
    <Section icon={Landmark} title="Company" description="Your company’s details. Only the owner can change them.">
      {data ? <CompanyForm key={data.updated_at} company={data} /> : <Skeleton className="h-28" />}
    </Section>
  )
}

function CompanyForm({ company }: { company: Company }) {
  const { isOwner } = useAuth()
  const save = useUpdateMyCompany()
  const [name, setName] = useState(company.name)
  const [website, setWebsite] = useState(company.website ?? '')
  const [industry, setIndustry] = useState(company.industry ?? '')
  const [country, setCountry] = useState(company.country)
  const changed = name.trim() !== company.name || website.trim() !== (company.website ?? '') || industry.trim() !== (company.industry ?? '') || country !== company.country

  const submit = (e: FormEvent) => {
    e.preventDefault()
    save.mutate(
      { name: name.trim(), website: withScheme(website), industry: industry.trim() || null, country },
      { onSuccess: () => toast.success('Company details saved'), onError: (err) => toast.error(err.message) },
    )
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={!isOwner} className="grid gap-3 md:grid-cols-4">
        <div>
          <Label className="mb-1.5 block">Company name</Label>
          <Input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label className="mb-1.5 block">Website</Label>
          <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="company.com" />
        </div>
        <div>
          <Label className="mb-1.5 block">Industry</Label>
          <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="For example, Education" />
        </div>
        <div>
          <Label className="mb-1.5 block">Country</Label>
          <CountryPicker value={country} onChange={setCountry} disabled={!isOwner} className="h-8 bg-transparent px-3.5" />
        </div>
        {isOwner && (
          <div className="md:col-span-4">
            <Button type="submit" disabled={!changed || save.isPending}>
              Save company details
            </Button>
          </div>
        )}
      </fieldset>
    </form>
  )
}
