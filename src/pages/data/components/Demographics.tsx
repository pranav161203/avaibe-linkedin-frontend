import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Globe } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { PageAudienceSnapshot } from '@/lib/api'
import { fmtNumber, fmtPct } from '@/lib/format'
import { cn } from '@/lib/utils'
import { IconTile } from '@/components/common'
import { Segmented } from '@/components/Segmented'
import { COUNTRIES, REGIONS } from '@/lib/countries'
import { homeCountry, inTargetIndustry, inTargetMarket, industries, market, marketRanks } from '@/lib/market'

const DIM_LABELS: Record<string, string> = {
  country: 'Country',
  location: 'Location',
  job_function: 'Job function',
  seniority: 'Seniority',
  industry: 'Industry',
  company_size: 'Company size',
}

type Row = { value: string; n: number; isCount: boolean }
type Order = 'size' | 'growth'

/** A place LinkedIn lists as a country on its own ("India") is that country */
const COUNTRY_NAMES = new Map(COUNTRIES.flatMap((c) => [c.name, ...(c.aka ?? [])].map((n) => [n.toLowerCase(), c.name])))
/** A country name LinkedIn uses (any of its names) → its ISO code, to total countries into regions */
const COUNTRY_CODES = new Map(COUNTRIES.flatMap((c) => [c.name, ...(c.aka ?? [])].map((n) => [n.toLowerCase(), c.iso])))

/** One snapshot's rows by dimension. Countries come from LinkedIn's exact per-country counts when the snapshot has them
 * (API sync); otherwise they are rolled up from LinkedIn's top places ("Greater Delhi Area, India" → India). */
function byDimension(snapshot: PageAudienceSnapshot | undefined) {
  const out = new Map<string, Row[]>()
  if (!snapshot) return { groups: out, exactCountries: false }
  for (const r of snapshot.rows) {
    const n = r.count ?? r.pct
    if (n == null) continue
    const list = out.get(r.dimension) ?? []
    list.push({ value: r.value, n, isCount: r.count != null })
    out.set(r.dimension, list)
  }
  const exactCountries = !!out.get('country')?.length
  const loc = out.get('location')
  if (!exactCountries && loc?.length) {
    const by = new Map<string, number>()
    for (const r of loc) {
      // A region without a country ("Los Angeles Metropolitan Area") can't be placed reliably
      const c = r.value.includes(',') ? r.value.split(',').at(-1)!.trim() : (COUNTRY_NAMES.get(r.value.trim().toLowerCase()) ?? homeCountry(r.value) ?? 'Other (region only)')
      by.set(c, (by.get(c) ?? 0) + r.n)
    }
    out.set('country', [...by].map(([value, n]) => ({ value, n, isCount: loc[0].isCount })))
  }
  for (const list of out.values()) list.sort((a, b) => b.n - a.n)
  return { groups: out, exactCountries }
}

/**
 * A follower or visitor breakdown (country, location, industry...). With `since` (an earlier follower snapshot), each
 * row also shows its change, and the list can be ordered by growth: where the page is gaining followers.
 */
export function Demographics({ snapshot, since, noun }: { snapshot: PageAudienceSnapshot | undefined; since?: PageAudienceSnapshot; noun: string }) {
  const [dim, setDim] = useState('country')
  const [order, setOrder] = useState<Order>('size')
  const now = useMemo(() => byDimension(snapshot), [snapshot])
  const then = useMemo(() => byDimension(since), [since])

  if (!snapshot) {
    return (
      <Card>
        <CardHeader>
          <span className="flex items-center gap-3"><IconTile icon={Globe} /><CardTitle className="text-base font-semibold">{noun[0].toUpperCase() + noun.slice(1)} demographics</CardTitle></span>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No {noun} breakdown available. <Link to="/import" className="underline">Import a LinkedIn export</Link> or record one below.
          </p>
        </CardContent>
      </Card>
    )
  }

  const dims = Object.keys(DIM_LABELS).filter((d) => now.groups.get(d)?.length)
  const active = dims.includes(dim) ? dim : dims[0]
  const rows = now.groups.get(active) ?? []
  const total = snapshot.total
  const geo = active === 'country' || active === 'location'
  const isTarget = (v: string) => (geo ? inTargetMarket(v) : active === 'industry' && inTargetIndustry(v))

  // Change since the earlier snapshot: only where both snapshots list the value with a count, and both count countries
  // the same way (exact, or rolled up from places)
  const comparable = !!since && rows[0]?.isCount && (active !== 'country' || now.exactCountries === then.exactCountries)
  const before = new Map((comparable ? (then.groups.get(active) ?? []) : []).filter((r) => r.isCount).map((r) => [r.value, r.n]))
  const change = (r: Row) => (before.has(r.value) ? r.n - before.get(r.value)! : null)
  const growth = comparable && before.size > 0
  const ordered = growth && order === 'growth' ? [...rows].filter((r) => change(r) != null).sort((a, b) => change(b)! - change(a)! || b.n - a.n) : rows

  // The top 6, plus target rows further down: the target market and target industries are always shown
  const top = [...ordered.slice(0, 6), ...ordered.slice(6).filter((r) => isTarget(r.value)).slice(0, 4)]
  const max = Math.max(1, ...top.map((r) => r.n))

  // Regions that hold a target country, totalled from the countries listed ("GCC: 3,120 followers")
  const targets = new Set(market().target_countries)
  const regions =
    active === 'country' && now.exactCountries
      ? REGIONS.filter((g) => g.codes.some((c) => targets.has(c))).map((g) => {
          const codes = new Set(g.codes)
          const sum = (list: Row[]) => list.filter((r) => codes.has(COUNTRY_CODES.get(r.value.toLowerCase()) ?? '')).reduce((s, r) => s + r.n, 0)
          return { name: g.name, n: sum(rows), change: growth ? sum(rows) - sum(then.groups.get('country') ?? []) : null }
        })
      : []

  const share = (r: { n: number }) => (rows[0]?.isCount && total ? r.n / total : rows[0]?.isCount ? null : r.n / 100)
  const sinceLabel = since ? format(parseISO(since.as_of), 'd MMM') : ''

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="flex items-center gap-3"><IconTile icon={Globe} /><CardTitle className="text-base font-semibold">{noun[0].toUpperCase() + noun.slice(1)} demographics</CardTitle></span>
            <div className="text-xs text-muted-foreground">
              As of {format(parseISO(snapshot.as_of), 'd MMM yyyy')}
              {total != null && ` · ${fmtNumber(total)} ${noun}`}
              {growth && ` · change since ${sinceLabel}`}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {growth && (
              <Segmented
                label="Order"
                options={[
                  { value: 'size', label: 'Largest' },
                  { value: 'growth', label: 'Growing' },
                ]}
                value={order}
                onChange={setOrder}
              />
            )}
            <Segmented label="Breakdown" options={dims.map((d) => ({ value: d, label: DIM_LABELS[d] }))} value={active} onChange={setDim} />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {regions.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {regions.map((g) => (
              <div key={g.name} className="flex flex-wrap items-baseline gap-x-2 rounded-lg border bg-primary/5 px-3 py-2 text-sm">
                <span className="font-semibold">{g.name}</span>
                <span className="whitespace-nowrap tabular-nums">
                  {fmtNumber(g.n)}
                  {share(g) != null && <span className="ml-2 text-muted-foreground">{fmtPct(share(g)!)}</span>}
                  {g.change != null && <Change n={g.change} />}
                </span>
              </div>
            ))}
          </div>
        )}
        <ul className="space-y-2.5">
          {top.map((r) => {
            const target = isTarget(r.value)
            const s = share(r)
            const c = growth ? change(r) : null
            return (
              <li key={r.value} className="text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className={cn('flex min-w-0 items-baseline', target && 'font-semibold')}>
                    <span className="truncate">{r.value}</span>
                    {target && (
                      <span className="ml-2 shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">Target</span>
                    )}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {r.isCount ? fmtNumber(r.n) : `${r.n}%`}
                    {s != null && r.isCount && <span className="ml-2 inline-block w-12 text-right">{fmtPct(s)}</span>}
                    {growth && <Change n={c} />}
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-muted">
                  <div className={cn('h-1.5 rounded-full', target ? 'bg-primary' : 'bg-[var(--chart-current)] opacity-60')} style={{ width: `${(r.n / max) * 100}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
        {active === 'country' && (
          <p className="mt-4 text-xs text-muted-foreground">
            {marketRanks(
              rows.map((r) => r.value),
              noun,
            )}
            {!now.exactCountries && ' Country totals are aggregated from LinkedIn regions. LinkedIn reports only the largest regions, so smaller countries are undercounted.'}
          </p>
        )}
        {active === 'industry' && industries() && snapshot.shares.industry_share != null && (
          <p className="mt-4 text-xs text-muted-foreground">
            {fmtPct(snapshot.shares.industry_share)} of {noun} are in {industries()}
            {since?.shares.industry_share != null && growth && ` (${fmtPct(since.shares.industry_share)} on ${sinceLabel})`}. LinkedIn lists the top 100 industries.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

/** "+12" / "−3" / "0" next to a number; a dash when there's nothing to compare with */
function Change({ n }: { n: number | null }) {
  return (
    <span className={cn('ml-2 inline-block w-12 text-right text-xs', n == null ? 'text-muted-foreground' : n > 0 ? 'text-good-fg' : n < 0 ? 'text-bad-fg' : 'text-muted-foreground')}>
      {n == null ? '–' : n > 0 ? `+${fmtNumber(n)}` : n < 0 ? `−${fmtNumber(-n)}` : '0'}
    </span>
  )
}
