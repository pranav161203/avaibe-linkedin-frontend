import type { Shares } from '@/lib/api'
import { industries, place } from '@/lib/market'

export const GROUPS: { key: keyof Shares; label: string; hint: string; color: string }[] = [
  {
    key: 'target_share',
    get label() {
      return `In ${place()}`
    },
    get hint() {
      return `Located in ${place()}`
    },
    color: 'var(--chart-1)',
  },
  { key: 'decision_maker_share', label: 'Decision-makers', hint: 'Owners, CXOs, VPs, directors', color: 'var(--chart-2)' },
  {
    key: 'industry_share',
    get label() {
      return industries() ? `${industries()} sector` : 'Target industries'
    },
    hint: 'Your target industries (Settings → Brand & audience)',
    color: 'var(--chart-3)',
  },
  { key: 'tech_share', label: 'Technology professionals', hint: 'Engineering and IT roles', color: 'var(--chart-4)' },
  { key: 'partner_share', label: 'Potential partners', hint: 'Business development and consulting', color: 'var(--chart-5)' },
]
