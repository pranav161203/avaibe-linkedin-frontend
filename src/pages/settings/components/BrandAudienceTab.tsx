import { useState } from 'react'
import { toast } from 'sonner'
import { Palette, Plus, RotateCcw, Target, UsersRound, X } from 'lucide-react'
import { Section } from '@/components/common'
import { SearchSelect } from '@/components/SearchSelect'
import { TagInput } from '@/components/TagInput'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/context/auth'
import type { AppSettings, BrandSettings, MarketSettings, SegmentSettings } from '@/lib/api'
import { REGIONS } from '@/lib/countries'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { COUNTRY_OPTIONS, INDUSTRIES, MAX_TARGET_COUNTRIES } from '@/lib/markets'
import { SEGMENT_FIELDS } from '../constants'
import { useGetMyCompany, useSaveSettings } from '@/pages/settings/queries'
import { SaveBar, SettingRow, SettingRows } from './SettingsForm'

type Targets = Pick<MarketSettings, 'target_countries' | 'target_industries' | 'target_cities'>
type BrandList = 'differentiators' | 'proof_points' | 'always' | 'avoid' | 'target_segments'
const MAX_EXAMPLES = 5

const SELECT = 'min-h-9 rounded-2xl bg-transparent px-3.5 py-1'
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
/** "abu dhabi" -> "Abu Dhabi" */
const title = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase())
const clean = (list: string[]) => list.map((s) => s.trim()).filter(Boolean)

/** What the AI and the analytics know about the brand and who it reaches: the brand kit, the market's targets and the
 * keywords that sort followers into groups. One save for all three. */
export function BrandAudienceTab({ settings }: { settings: AppSettings }) {
  const { isOwner } = useAuth()
  const save = useSaveSettings()
  const company = useGetMyCompany().data
  const saved = settings.current
  const auto = settings.market
  const initialTargets: Targets = {
    target_countries: saved.market.target_countries,
    target_industries: saved.market.target_industries,
    target_cities: saved.market.target_cities,
  }
  const [brand, setBrand] = useState<BrandSettings>(saved.brand)
  const [targets, setTargets] = useState<Targets>(initialTargets)
  const [groups, setGroups] = useState<SegmentSettings>(saved.segments)
  const [saving, setSaving] = useState(false)

  const b =
    <K extends keyof BrandSettings>(k: K) =>
    (v: BrandSettings[K]) =>
      setBrand((d) => ({ ...d, [k]: v }))
  const t =
    <K extends keyof Targets>(k: K) =>
    (v: Targets[K]) =>
      setTargets((d) => ({ ...d, [k]: v }))
  const list = (k: BrandList) => ({ value: brand[k], onChange: b(k), layout: 'list' as const, disabled: !isOwner })

  const changed = { brand: !same(brand, saved.brand), market: !same(targets, initialTargets), segments: !same(groups, saved.segments) }
  const discard = () => {
    setBrand(saved.brand)
    setTargets(initialTargets)
    setGroups(saved.segments)
  }
  const submit = async () => {
    const lists = (o: object) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? clean(v) : v]))
    const jobs = []
    if (changed.brand) jobs.push(save.mutateAsync({ section: 'brand', body: { ...lists(brand), website: company?.website ?? brand.website } as BrandSettings }))
    if (changed.market) jobs.push(save.mutateAsync({ section: 'market', body: { ...saved.market, ...(lists(targets) as Targets) } }))
    if (changed.segments) jobs.push(save.mutateAsync({ section: 'segments', body: lists(groups) as SegmentSettings }))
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
  const restoreGroups = () =>
    save.mutate({ section: 'segments', reset: true }, { onSuccess: () => toast.success('Default groups restored'), onError: (e) => toast.error(e.message) })

  return (
    <div className="space-y-4">
      <Section
        icon={Palette}
        title="About your brand"
        description="What the AI knows about your company. Leave out passwords, personal data and confidential deals."
      >
        <SettingRows>
          <SettingRow label="Company summary" htmlFor="brand_summary" note="What the company does, in a few sentences.">
            <Textarea id="brand_summary" rows={3} maxLength={1500} value={brand.company_summary} onChange={(e) => b('company_summary')(e.target.value)} />
          </SettingRow>
          <SettingRow label="Brand voice" htmlFor="brand_voice" note="How posts should sound.">
            <Textarea id="brand_voice" rows={2} maxLength={1000} value={brand.voice} onChange={(e) => b('voice')(e.target.value)} />
          </SettingRow>
          <SettingRow label="Always" note="Rules every post follows, e.g. “End with a question”.">
            <TagInput {...list('always')} max={20} placeholder="Add a rule" />
          </SettingRow>
          <SettingRow
            label="Services"
            htmlFor="brand_services"
            note={brand.services.length ? 'Ideas stay within these.' : <span className="text-warn-fg">Add your services so ideas are specific.</span>}
          >
            <TagInput id="brand_services" value={brand.services} onChange={b('services')} placeholder="Add a service" disabled={!isOwner} />
          </SettingRow>
          <SettingRow label="Strengths" note="What customers would recognise you for.">
            <TagInput {...list('differentiators')} placeholder="Add a strength" />
          </SettingRow>
          <SettingRow label="Proof points" note="Projects, clients and results. Say which need permission before naming.">
            <TagInput {...list('proof_points')} placeholder="Add a proof point" />
          </SettingRow>
          <SettingRow label="Avoid" note="Claims or topics the AI must never suggest.">
            <TagInput {...list('avoid')} placeholder="Add something to avoid" />
          </SettingRow>
          <SettingRow label="Languages" htmlFor="brand_languages" note="Up to 5.">
            <TagInput id="brand_languages" value={brand.languages} onChange={b('languages')} max={5} placeholder="Add a language" disabled={!isOwner} />
          </SettingRow>
          <SettingRow
            label="Example posts"
            note={brand.example_posts.length ? 'The AI copies their style, not their facts.' : 'Until you add some, the AI follows your most-engaged posts.'}
          >
            <ExamplePosts value={brand.example_posts} onChange={b('example_posts')} disabled={!isOwner} />
          </SettingRow>
        </SettingRows>
      </Section>

      <Section icon={Target} title="Who you reach" description="Empty fields follow your company’s country.">
        <SettingRows>
          <SettingRow label="Countries" htmlFor="reach_countries" note="Where your customers are.">
            <div className="space-y-2">
              <SearchSelect
                multiple
                id="reach_countries"
                className={SELECT}
                options={COUNTRY_OPTIONS}
                value={targets.target_countries}
                onChange={t('target_countries')}
                placeholder={`Automatic: ${auto.target_country_names.join(', ') || 'your company’s country'}`}
                searchLabel="Search country"
                disabled={!isOwner}
              />
              {isOwner && (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button type="button" size="sm" variant="outline" className="rounded-full" />}>
                    <Plus /> Add a region
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72">
                    {REGIONS.map((g) => {
                      const missing = g.codes.filter((c) => !targets.target_countries.includes(c))
                      const room = MAX_TARGET_COUNTRIES - targets.target_countries.length
                      return (
                        <DropdownMenuItem
                          key={g.name}
                          disabled={!missing.length || missing.length > room}
                          onClick={() => t('target_countries')([...targets.target_countries, ...missing])}
                        >
                          <span className="flex-1">{g.name}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {!missing.length ? 'Added' : missing.length > room ? `${MAX_TARGET_COUNTRIES}-country limit` : `${g.codes.length} countries`}
                          </span>
                        </DropdownMenuItem>
                      )
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </SettingRow>
          <SettingRow label="Industries" htmlFor="reach_industries" note="Empty means all industries.">
            <SearchSelect
              multiple
              id="reach_industries"
              className={SELECT}
              options={INDUSTRIES}
              value={targets.target_industries}
              onChange={t('target_industries')}
              placeholder="All industries"
              searchLabel="Search industry"
              disabled={!isOwner}
            />
          </SettingRow>
          <SettingRow label="Cities" htmlFor="reach_cities" note="Empty means the main cities of your countries.">
            <TagInput
              id="reach_cities"
              value={targets.target_cities}
              onChange={t('target_cities')}
              placeholder={targets.target_cities.length ? 'Add a city' : `Automatic: ${auto.target_cities.slice(0, 3).map(title).join(', ')}`}
              disabled={!isOwner}
            />
          </SettingRow>
          <SettingRow label="Audiences" note="The groups your posts are written for.">
            <TagInput {...list('target_segments')} placeholder="Add an audience" />
          </SettingRow>
        </SettingRows>
      </Section>

      <Section
        icon={UsersRound}
        title="Follower groups"
        description="Keywords matched against LinkedIn job data. “director” also matches “Managing Director”."
        actions={
          isOwner && (
            <Button size="sm" variant="ghost" onClick={restoreGroups} disabled={save.isPending}>
              <RotateCcw /> Restore defaults
            </Button>
          )
        }
      >
        <SettingRows>
          {SEGMENT_FIELDS.map((f) => (
            <SettingRow key={f.key} label={f.label} htmlFor={`group_${f.key}`} note={f.hint}>
              <TagInput
                id={`group_${f.key}`}
                value={groups[f.key]}
                onChange={(v) => setGroups((g) => ({ ...g, [f.key]: v }))}
                placeholder="Add a keyword"
                disabled={!isOwner}
              />
            </SettingRow>
          ))}
        </SettingRows>
      </Section>

      {isOwner && <SaveBar dirty={changed.brand || changed.market || changed.segments} saving={saving} onSave={submit} onDiscard={discard} />}
    </div>
  )
}

/** Up to five whole posts the team thinks are just right: the AI matches their tone, length and structure. */
function ExamplePosts({ value, onChange, disabled }: { value: string[]; onChange: (v: string[]) => void; disabled: boolean }) {
  const set = (i: number, text: string) => onChange(value.map((v, j) => (j === i ? text : v)))
  return (
    <div className="space-y-2">
      {value.map((text, i) => (
        <div key={i} className="relative">
          <Textarea
            aria-label={`Example post ${i + 1}`}
            rows={4}
            maxLength={3000}
            value={text}
            disabled={disabled}
            onChange={(e) => set(i, e.target.value)}
            placeholder="Paste a post"
            className="pr-10"
          />
          {!disabled && (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove example post ${i + 1}`}
              className="absolute top-1.5 right-1.5"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
            >
              <X />
            </Button>
          )}
        </div>
      ))}
      {!disabled && value.length < MAX_EXAMPLES && (
        <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={() => onChange([...value, ''])}>
          <Plus /> Add an example post
        </Button>
      )}
    </div>
  )
}
