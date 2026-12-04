import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { Lead } from '@/lib/api'
import { SOURCE_LABEL } from '../constants'
import { place } from '@/lib/market'

export function LeadSources({ leads }: { leads: Lead[] }) {
  const group = (key: (l: Lead) => string | null) => {
    const m = new Map<string, { n: number; won: number; inMarket: number }>()
    for (const l of leads) {
      const k = key(l)
      if (!k) continue
      const g = m.get(k) ?? { n: 0, won: 0, inMarket: 0 }
      g.n += 1
      if (l.stage === 'won') g.won += 1
      if (l.in_target_market) g.inMarket += 1
      m.set(k, g)
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n)
  }
  const bySource = group((l) => SOURCE_LABEL[l.source])
  const byTopic = group((l) => l.post_topic ?? (l.post_id ? 'Untagged post' : null))
  const max = Math.max(1, ...bySource.map(([, g]) => g.n))
  const list = (title: string, rows: [string, { n: number; won: number; inMarket: number }][], note?: string) => (
    <div>
      <div className="mb-2 text-sm font-medium">{title}</div>
      {rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">{note}</p>
      ) : (
        <div className="space-y-1.5">
          {rows.slice(0, 6).map(([k, g]) => (
            <div key={k} className="grid grid-cols-[minmax(0,1fr)_48px_auto] items-center gap-2 text-sm">
              <span className="truncate" title={k}>
                {k}
              </span>
              <span className="h-2 rounded-full bg-muted">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(g.n / max) * 100}%` }} />
              </span>
              <span className="w-28 text-xs text-muted-foreground tabular-nums">
                <b className="text-foreground">{g.n}</b> · {g.inMarket} in {place()} · {g.won} won
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
  return (
    <Card className="mt-4">
      <CardHeader>
        <div className="text-sm font-medium">Where leads come from</div>
        <p className="text-xs text-muted-foreground">Small samples are not conclusive. Wait for a consistent pattern across several leads before changing strategy.</p>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        {list('By source', bySource)}
        {list('By post topic', byTopic, 'Link leads to their source post to see which topics generate enquiries.')}
      </CardContent>
    </Card>
  )
}
