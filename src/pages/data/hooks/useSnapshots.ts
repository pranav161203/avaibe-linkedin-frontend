import { useMemo } from 'react'
import type { PageAudienceSnapshot } from '@/lib/api'
import { useGetPageAudience } from '@/pages/data/queries'

/** The latest snapshot of one audience, the one before it (for "change since"), and the one at the start of a period
 * (the last on or before `from`, else the oldest), for change over that period */
export function useSnapshots(accountId: number | undefined, kind: 'followers' | 'visitors', from?: string) {
  const { data = [] } = useGetPageAudience(accountId)
  return useMemo(() => {
    const list = data.filter((d) => d.audience === kind).sort((a, b) => a.as_of.localeCompare(b.as_of))
    const latest = list.at(-1) as PageAudienceSnapshot | undefined
    const start = from ? (list.filter((s) => s.as_of <= from).at(-1) ?? list[0]) : undefined
    return { latest, before: list.at(-2) as PageAudienceSnapshot | undefined, start: start !== latest ? start : undefined }
  }, [data, kind, from])
}
