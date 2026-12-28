import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight, Circle, Rocket } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { CardHeading } from '@/components/common'
import { useAuth } from '@/context/auth'
import type { SetupStepKey } from '@/lib/api'
import { useGetCompanySetup } from '@/pages/settings/queries'

const STEPS: Record<SetupStepKey, { text: string; to: string }> = {
  brand: { text: 'Describe your company and services', to: '/settings?tab=brand' },
  audience: { text: 'Name the audiences you write for', to: '/settings?tab=brand' },
  linkedin: { text: 'Connect LinkedIn or import your posts', to: '/settings?tab=linkedin' },
  knowledge: { text: 'Add facts to the knowledge base', to: '/brand/knowledge' },
  team: { text: 'Invite a teammate', to: '/settings?tab=team' },
}

/** A new company's first steps, ticked by what it has really done. Shown to the owner until every step is done. */
export function SetupChecklist() {
  const { isOwner } = useAuth()
  const { data } = useGetCompanySetup(isOwner)
  if (!isOwner || !data || data.done === data.total) return null
  return (
    <Card className="mb-4">
      <CardHeader>
        <CardHeading
          icon={Rocket}
          title="Set up your company"
          sub={`${data.done} of ${data.total} done`}
          action={
            <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="h-full rounded-full bg-primary" style={{ width: `${(100 * data.done) / data.total}%` }} />
            </div>
          }
        />
      </CardHeader>
      <CardContent>
        <ul className="-mx-2 grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.steps.map((s) => (
            <li key={s.key}>
              <Link
                to={STEPS[s.key].to}
                className="flex items-center gap-2.5 rounded-md px-2 py-2 text-sm hover:bg-muted"
                aria-label={`${STEPS[s.key].text}${s.done ? ' (done)' : ''}`}
              >
                {s.done ? <CheckCircle2 className="size-4 shrink-0 text-primary" /> : <Circle className="size-4 shrink-0 text-muted-foreground" />}
                <span className={`min-w-0 flex-1 ${s.done ? 'text-muted-foreground line-through' : ''}`}>{STEPS[s.key].text}</span>
                {!s.done && <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
