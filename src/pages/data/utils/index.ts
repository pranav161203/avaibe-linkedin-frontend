import type { Post } from '@/lib/api'

export const sum = (vals: (number | null)[]) => {
  const v = vals.filter((x): x is number => x != null)
  return v.length ? v.reduce((a, b) => a + b, 0) : null
}

export const postDate = (p: Post) => p.published_at_local.slice(0, 10)

export const postImpressions = (p: Post) => p.snapshots[p.snapshots.length - 1]?.impressions ?? null

