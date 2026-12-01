import type { Experiment } from '@/lib/api'
import type { Item } from '@/hooks/suggestion-items'

/** "29 Dec" from a date or a timestamp */
export function shortDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** "+40%" / "−12%" */
export function liftText(lift: number | null): string {
  if (lift === null) return '—'
  const pct = Math.round(lift * 100)
  return `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct)}%`
}

/** Suggestions and post ideas the team can try as a test: content, not data fixes or page setup */
export function isTestable(item: Item): boolean {
  return item.area === 'content'
}

/** What a test of this item is measured on: clicks for call-to-action suggestions, otherwise the page's main metric */
export function testMetric(item: Item, pageMetric: string | undefined): string {
  if (item.rule?.category === 'cta') return 'clicks'
  return pageMetric === 'uae_impressions' ? 'uae_impressions' : 'impressions'
}

/** The running test of each suggestion, and the latest finished one */
export function testsByKey(tests: Experiment[] | undefined) {
  const running = new Map<string, Experiment>()
  const last = new Map<string, Experiment>()
  for (const t of tests ?? []) {
    if (t.status === 'running') running.set(t.key, t)
    else if (!last.has(t.key)) last.set(t.key, t) // newest first
  }
  return { running, last }
}
