import { TriangleAlert } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { SearchSelect } from '@/components/SearchSelect'
import { fmtNumber } from '@/lib/format'
import { TARGET_KINDS } from '@/lib/publishing'
import type { PlannedPost, TargetField } from '@/lib/api'
import { TARGET_MIN_MEMBERS } from '../constants'
import { useGetTargets } from '../queries'

export type Targets = Record<TargetField, string[]>

/** Targeted post: shown in the feed only to the page's followers who match: any chosen value of a kind, every kind
 * chosen. Each kind shows once the page has that follower breakdown (from a LinkedIn sync). */
export function AudienceField({ accountId, value, onChange, initial }: { accountId: number; value: Targets; onChange: (v: Targets) => void; initial?: PlannedPost }) {
  const { data } = useGetTargets(accountId)
  const kinds = TARGET_KINDS.map((k) => {
    const options = data?.[k.options] ?? []
    // Values already on the post stay choosable even if the follower list changed since
    const kept = (initial?.[k.field] ?? []).filter((t) => !options.some((o) => o.code === t.code))
    const chosen = value[k.field].reduce((n, code) => n + (options.find((o) => o.code === code)?.followers ?? 0), 0)
    const total = options.reduce((n, o) => n + (o.followers ?? 0), 0)
    return {
      ...k,
      chosen,
      total,
      options: [
        ...options.map((o) => ({ value: o.code, label: o.name, hint: o.followers != null ? `${fmtNumber(o.followers)} followers` : undefined })),
        ...kept.map((t) => ({ value: t.code, label: t.name })),
      ],
    }
  }).filter((k) => k.options.length > 0)
  if (kinds.length === 0) return null

  // Estimate: the follower total times the share chosen in each kind (LinkedIn counts the real audience when posting)
  const used = kinds.filter((k) => value[k.field].length > 0)
  const followers = data?.followers ?? Math.max(0, ...kinds.map((k) => k.total))
  const reach = Math.round(used.reduce((n, k) => n * (k.total ? k.chosen / k.total : 0), followers))
  const small = used.length > 0 && reach <= TARGET_MIN_MEMBERS

  return (
    <div>
      <Label className="mb-2 block font-semibold">Audience</Label>
      <div className="grid gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-center sm:gap-x-3">
        {kinds.map((k) => (
          <div key={k.field} className="contents">
            <Label htmlFor={k.field} className="text-xs text-muted-foreground max-sm:-mb-1 sm:text-sm">
              {k.label}
            </Label>
            <SearchSelect
              multiple
              id={k.field}
              options={k.options}
              value={value[k.field]}
              onChange={(v) => onChange({ ...value, [k.field]: v })}
              placeholder="Any"
              searchLabel={`Search follower ${k.label.toLowerCase()}`}
            />
          </div>
        ))}
      </div>
      {used.length > 0 && (
        <p className={small ? 'mt-1.5 flex items-start gap-1.5 text-xs text-bad-fg' : 'mt-1.5 text-xs text-muted-foreground'}>
          {small && <TriangleAlert className="mt-px size-3.5 shrink-0" />}
          {small
            ? `About ${fmtNumber(reach)} followers. LinkedIn needs a targeted audience of more than ${TARGET_MIN_MEMBERS} members.`
            : `Shown in the feed only to matching followers: about ${fmtNumber(reach)}${followers ? ` of ${fmtNumber(followers)}` : ''}.`}
        </p>
      )}
    </div>
  )
}
