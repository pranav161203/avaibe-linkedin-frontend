import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { ArrowRight, Banknote, Filter, Trophy } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CardHeading, EmptyState, PageHeader, SimpleSelect } from '@/components/common'
import { useAccount } from '@/context/account'
import { type Lead } from '@/lib/api'
import { FORMAT_LABELS, fmtNumber, fmtPct } from '@/lib/format'
import { useMarket } from '@/hooks/market'
import { money } from '@/pages/leads/utils'
import { FROM_LINKEDIN, SOURCE_LABEL } from '@/pages/leads/constants'
import { MoneyList } from './components/MoneyList'
import { PERIODS } from './constants/periods'
import { latestImpressions, latestClicks } from './utils/post-numbers'
import { useGetAllPosts } from '@/pages/data/queries'
import { useGetLeads } from '@/pages/leads/queries'
import { place } from '@/lib/market'

export function ResultsPage() {
  const { account } = useAccount()
  const fmtMoney = money(useMarket().currency)
  const [period, setPeriod] = useState('90')
  const { data: leads = [], isLoading: leadsLoading } = useGetLeads(account?.id)
  const { data: allPosts = [], isLoading: postsLoading } = useGetAllPosts()

  const r = useMemo(() => {
    if (!account) return null
    const inPeriod = (date: string) => period === 'all' || differenceInCalendarDays(new Date(), parseISO(date)) < Number(period)
    const posts = allPosts.filter((p) => p.account_id === account.id && inPeriod(p.published_at_local.slice(0, 10)))
    const periodLeads = leads.filter((l) => inPeriod(l.received_on))
    const fromLinkedIn = periodLeads.filter((l) => FROM_LINKEDIN.includes(l.source))
    const won = fromLinkedIn.filter((l) => l.stage === 'won')
    const sumValue = (ls: Lead[]) => ls.reduce((s, l) => s + (l.value ?? 0), 0)

    const postById = new Map(allPosts.map((p) => [p.id, p]))
    const byPost = new Map<number, Lead[]>()
    for (const l of periodLeads) if (l.post_id) byPost.set(l.post_id, [...(byPost.get(l.post_id) ?? []), l])
    const postRows = [...byPost.entries()]
      .map(([id, ls]) => {
        const p = postById.get(id)
        const imp = p ? latestImpressions(p) : 0
        return {
          id,
          post: p,
          title: ls[0].post_title ?? p?.caption?.split('\n')[0] ?? 'Post',
          leads: ls.length,
          qualified: ls.filter((l) => l.is_qualified).length,
          won: ls.filter((l) => l.stage === 'won').length,
          wonValue: sumValue(ls.filter((l) => l.stage === 'won')),
          per10k: imp ? (ls.length / imp) * 10_000 : null,
        }
      })
      .sort((a, b) => b.qualified - a.qualified || b.leads - a.leads || b.wonValue - a.wonValue)

    const group = (key: (l: Lead) => string) => {
      const m = new Map<string, { leads: number; won: number; wonValue: number; openValue: number }>()
      for (const l of periodLeads) {
        const k = key(l)
        const g = m.get(k) ?? { leads: 0, won: 0, wonValue: 0, openValue: 0 }
        g.leads += 1
        if (l.stage === 'won') {
          g.won += 1
          g.wonValue += l.value ?? 0
        } else if (l.stage !== 'lost') g.openValue += l.value ?? 0
        m.set(k, g)
      }
      return [...m.entries()].sort((a, b) => b[1].wonValue - a[1].wonValue || b[1].leads - a[1].leads)
    }
    const totalWonValue = sumValue(periodLeads.filter((l) => l.stage === 'won'))

    return {
      funnel: [
        { label: 'Impressions', value: posts.reduce((s, p) => s + latestImpressions(p), 0), hint: `${posts.length} posts` },
        { label: 'Clicks', value: posts.reduce((s, p) => s + latestClicks(p), 0), hint: 'On these posts' },
        { label: 'Leads from LinkedIn', value: fromLinkedIn.length, hint: `Of ${periodLeads.length} total leads` },
        { label: 'Qualified', value: fromLinkedIn.filter((l) => l.is_qualified).length, hint: `Decision-makers in ${place()}` },
        { label: 'Won', value: won.length, hint: fmtMoney(sumValue(won)) },
      ],
      postRows,
      bySource: group((l) => SOURCE_LABEL[l.source]),
      totalWonValue,
      linkedInWonValue: sumValue(won),
      leadsCount: periodLeads.length,
    }
  }, [account, allPosts, leads, period])

  if (!account) return null
  const loading = leadsLoading || postsLoading

  return (
    <div className="mx-auto max-w-page space-y-4">
      <PageHeader
        eyebrow="Leads & sales"
        title="Results"
        description="LinkedIn’s business impact: the path from impressions to won deals, the posts that generated enquiries, and revenue by source."
        actions={<SimpleSelect label="Period" value={period} onChange={setPeriod} options={PERIODS} />}
      />

      {loading || !r ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : r.leadsCount === 0 ? (
        <EmptyState>
          No leads in this period. Results appear once enquiries are recorded in the <Link to="/leads/log" className="underline">Leads log</Link>.
        </EmptyState>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardHeading icon={Filter} title="Conversion funnel" sub={`${account.name} · Conversion rate between steps`} />
            </CardHeader>
            <CardContent>
              <ol className="grid gap-2 md:grid-cols-5">
                {r.funnel.map((step, i) => {
                  const prev = r.funnel[i - 1]
                  return (
                    <li key={step.label} className="rounded-xl border bg-muted/30 p-3">
                      <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                        {step.label}
                        {prev && (
                          <span className="inline-flex items-center gap-0.5 tabular-nums" title={`Share of “${prev.label}” that reached this step`}>
                            <ArrowRight className="size-3" />
                            {prev.value ? fmtPct(step.value / prev.value) : '–'}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{fmtNumber(step.value)}</div>
                      <div className="text-xs text-muted-foreground">{step.hint}</div>
                    </li>
                  )
                })}
              </ol>
              <p className="mt-3 text-xs text-muted-foreground">
                Leads are counted by date received and posts by publish date. Only leads attributed to a post or the page count as LinkedIn leads.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardHeading icon={Trophy} title="Posts that brought leads" sub="Ranked by qualified leads. Link leads to posts in the Leads log for complete results." />
            </CardHeader>
            <CardContent className="overflow-x-auto px-0">
              {r.postRows.length === 0 ? (
                <p className="px-4 pb-2 text-sm text-muted-foreground">No leads in this period are linked to a post.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Post</TableHead>
                      <TableHead className="text-right">Leads</TableHead>
                      <TableHead className="text-right">Qualified</TableHead>
                      <TableHead className="text-right">Won</TableHead>
                      <TableHead className="text-right">Won value</TableHead>
                      <TableHead className="pr-4 text-right" title="Leads per 10,000 impressions, for comparing posts with different reach">
                        Per 10k impressions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {r.postRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="max-w-96 pl-4">
                          <Link to={`/posts/${row.id}`} className="line-clamp-1 font-medium hover:underline">
                            {row.title}
                          </Link>
                          <div className="text-xs text-muted-foreground">
                            {[row.post?.topic, row.post ? FORMAT_LABELS[row.post.format] : null, row.post?.published_at_local.slice(0, 10)].filter(Boolean).join(' · ')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{row.leads}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.qualified}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.won}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.wonValue ? fmtMoney(row.wonValue) : '–'}</TableCell>
                        <TableCell className="pr-4 text-right tabular-nums">{row.per10k == null ? '–' : row.per10k.toFixed(1)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardHeading
                icon={Banknote}
                title="Revenue by source"
                sub={
                  r.totalWonValue
                    ? `${fmtMoney(r.linkedInWonValue)} of ${fmtMoney(r.totalWonValue)} won this period came through LinkedIn (${fmtPct(r.linkedInWonValue / r.totalWonValue)})`
                    : 'No deals won this period. Open deals are shown below.'
                }
              />
            </CardHeader>
            <CardContent>
              <MoneyList title="By source" rows={r.bySource} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
