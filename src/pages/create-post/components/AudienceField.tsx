import { TriangleAlert } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { SearchSelect } from '@/components/SearchSelect'
import { fmtNumber } from '@/lib/format'
import type { PlannedPost } from '@/lib/api'
import { TARGET_MIN_MEMBERS } from '../constants'
import { useGetTargetCountries } from '../queries'

/** Targeted post: shown in the feed only to the page's followers in chosen countries. Hidden until the page has a
 * follower breakdown by country (from a LinkedIn sync). */
export function AudienceField({ accountId, value, onChange, initial }: { accountId: number; value: string[]; onChange: (v: string[]) => void; initial?: PlannedPost }) {
  const { data } = useGetTargetCountries(accountId)
  const countries = data?.countries ?? []
  // Countries already on the post stay choosable even if the follower list changed since
  const kept = (initial?.target_geos ?? []).filter((t) => !countries.some((c) => c.code === t.code))
  if (countries.length === 0 && kept.length === 0) return null
  const options = [
    ...countries.map((c) => ({ value: c.code, label: c.name, hint: c.followers != null ? `${fmtNumber(c.followers)} followers` : undefined })),
    ...kept.map((t) => ({ value: t.code, label: t.name })),
  ]
  const reach = value.reduce((n, code) => n + (countries.find((c) => c.code === code)?.followers ?? 0), 0)
  const small = value.length > 0 && reach <= TARGET_MIN_MEMBERS

  return (
    <div>
      <Label htmlFor="audience" className="mb-2 block font-semibold">
        Audience
      </Label>
      <SearchSelect multiple id="audience" options={options} value={value} onChange={onChange} placeholder="Everyone" searchLabel="Search follower countries" />
      {value.length > 0 && (
        <p className={small ? 'mt-1.5 flex items-start gap-1.5 text-xs text-bad-fg' : 'mt-1.5 text-xs text-muted-foreground'}>
          {small && <TriangleAlert className="mt-px size-3.5 shrink-0" />}
          {small
            ? `About ${fmtNumber(reach)} followers. LinkedIn needs a targeted audience of more than ${TARGET_MIN_MEMBERS} members.`
            : `Shown in the feed only to followers there: about ${fmtNumber(reach)}${data?.followers ? ` of ${fmtNumber(data.followers)}` : ''}.`}
        </p>
      )}
    </div>
  )
}
