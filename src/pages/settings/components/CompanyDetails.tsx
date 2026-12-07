import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Clock, Landmark } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Section } from '@/components/common'
import { CountryPicker } from '@/components/CountryPicker'
import { SearchSelect } from '@/components/SearchSelect'
import { useAuth } from '@/context/auth'
import type { AppSettings, Company, MarketSettings } from '@/lib/api'
import { COUNTRY_OPTIONS, CURRENCIES } from '@/lib/markets'
import { cn } from '@/lib/utils'
import { WEEKDAYS } from '../constants'
import { timeZones } from '../utils'
import { useGetMyCompany, useGetSettings, useSaveSettings, useUpdateMyCompany } from '@/pages/settings/queries'
import { SaveBar, SettingRow, SettingRows } from './SettingsForm'

type Region = Pick<MarketSettings, 'time_zone' | 'currency' | 'work_days' | 'holiday_countries'>

const SELECT = 'min-h-9 rounded-full bg-transparent px-3.5 py-1'

/** "company.com" -> "https://company.com"; empty -> null */
function withScheme(v: string) {
  const t = v.trim()
  return t ? (/^https?:\/\//i.test(t) ? t : `https://${t}`) : null
}

/** The company's details and region. Everyone sees them; only the owner changes them. */
export function CompanyDetails() {
  const company = useGetMyCompany().data
  const settings = useGetSettings().data
  if (!company || !settings) return <Skeleton className="h-96" />
  return <CompanyForm key={`${company.updated_at}|${JSON.stringify(settings.current.market)}`} company={company} settings={settings} />
}

function CompanyForm({ company, settings }: { company: Company; settings: AppSettings }) {
  const { isOwner } = useAuth()
  const updateCompany = useUpdateMyCompany()
  const save = useSaveSettings()
  const m = settings.current.market
  const auto = settings.market
  const initial = { name: company.name, website: company.website ?? '', industry: company.industry ?? '', country: company.country }
  const initialRegion: Region = { time_zone: m.time_zone, currency: m.currency, work_days: m.work_days, holiday_countries: m.holiday_countries }
  const [details, setDetails] = useState(initial)
  const [region, setRegion] = useState<Region>(initialRegion)
  const [saving, setSaving] = useState(false)
  const zones = useMemo(() => timeZones().map((z) => ({ value: z, label: z.replaceAll('_', ' ') })), [])
  const d = (k: keyof typeof initial) => (v: string) => setDetails((x) => ({ ...x, [k]: v }))
  const r =
    <K extends keyof Region>(k: K) =>
    (v: Region[K]) =>
      setRegion((x) => ({ ...x, [k]: v }))

  const changed = {
    company: JSON.stringify(details) !== JSON.stringify(initial),
    region: JSON.stringify(region) !== JSON.stringify(initialRegion),
  }
  const zoneAuto = `Automatic (${auto.time_zone.replaceAll('_', ' ')})`
  const days = region.work_days.length ? region.work_days : auto.work_days

  const submit = async () => {
    if (details.name.trim().length < 2) return toast.error('Enter the company name.')
    const jobs = []
    if (changed.company)
      jobs.push(
        updateCompany.mutateAsync({
          name: details.name.trim(),
          website: withScheme(details.website),
          industry: details.industry.trim() || null,
          country: details.country,
        }),
      )
    if (changed.region) jobs.push(save.mutateAsync({ section: 'market', body: { ...m, ...region } }))
    setSaving(true)
    try {
      await Promise.all(jobs)
      toast.success('Saved')
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSaving(false)
    }
  }
  const discard = () => {
    setDetails(initial)
    setRegion(initialRegion)
  }

  return (
    <fieldset disabled={!isOwner} className="min-w-0 space-y-4">
      <Section icon={Landmark} title="Company">
        <SettingRows>
          <SettingRow label="Company name" htmlFor="company_name">
            <Input id="company_name" className="h-9" minLength={2} value={details.name} onChange={(e) => d('name')(e.target.value)} />
          </SettingRow>
          <SettingRow label="Website" htmlFor="company_website">
            <Input id="company_website" className="h-9" value={details.website} onChange={(e) => d('website')(e.target.value)} placeholder="company.com" />
          </SettingRow>
          <SettingRow label="Industry" htmlFor="company_industry">
            <Input
              id="company_industry"
              className="h-9"
              value={details.industry}
              onChange={(e) => d('industry')(e.target.value)}
              placeholder="For example, Education"
            />
          </SettingRow>
          <SettingRow label="Country" note="Sets the automatic region and target market.">
            <CountryPicker value={details.country} onChange={d('country')} disabled={!isOwner} className="h-9 bg-transparent px-3.5" />
          </SettingRow>
        </SettingRows>
      </Section>

      <Section icon={Clock} title="Region" description="Empty fields follow your target countries.">
        <SettingRows>
          <SettingRow label="Time zone" htmlFor="region_zone" note="For dates, posting times and the calendar.">
            <SearchSelect
              id="region_zone"
              className={SELECT}
              options={[{ value: '', label: zoneAuto }, ...zones]}
              value={region.time_zone}
              onChange={r('time_zone')}
              placeholder={zoneAuto}
              searchLabel="Search time zone"
              disabled={!isOwner}
            />
          </SettingRow>
          <SettingRow label="Currency" htmlFor="region_currency" note="For lead values.">
            <SearchSelect
              id="region_currency"
              className={SELECT}
              options={[{ value: '', label: `Automatic (${auto.currency})` }, ...CURRENCIES.map((c) => ({ value: c, label: c }))]}
              value={region.currency}
              onChange={r('currency')}
              placeholder={`Automatic (${auto.currency})`}
              searchLabel="Search currency"
              disabled={!isOwner}
            />
          </SettingRow>
          <SettingRow label="Work week" note={region.work_days.length ? undefined : 'Automatic. Click a day to change it.'}>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Work days">
              {WEEKDAYS.map((w) => {
                const on = days.includes(w.value)
                return (
                  <button
                    key={w.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => r('work_days')(on ? days.filter((x) => x !== w.value) : [...days, w.value].sort())}
                    className={cn(
                      'h-9 w-11 rounded-full border text-xs transition-colors disabled:opacity-50',
                      on ? 'border-primary/40 bg-primary/10 font-medium text-foreground' : 'border-input text-muted-foreground hover:border-foreground/25',
                    )}
                  >
                    {w.label}
                  </button>
                )
              })}
            </div>
          </SettingRow>
          <SettingRow label="Other holidays" htmlFor="region_holidays" note="Countries whose public holidays also appear on the calendar.">
            <SearchSelect
              multiple
              id="region_holidays"
              className={cn(SELECT, 'rounded-2xl')}
              options={COUNTRY_OPTIONS}
              value={region.holiday_countries}
              onChange={r('holiday_countries')}
              placeholder="None"
              searchLabel="Search country"
              disabled={!isOwner}
            />
          </SettingRow>
        </SettingRows>
      </Section>

      {isOwner && <SaveBar dirty={changed.company || changed.region} saving={saving} onSave={submit} onDiscard={discard} />}
    </fieldset>
  )
}
