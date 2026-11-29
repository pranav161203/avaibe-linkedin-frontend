import { ROLE_HELP, ROLE_LABELS, useAuth } from '@/context/auth'
import { DetailRow, DetailsCard, TimeZoneSelect } from './DetailsCard'

export function SignedInDetails() {
  const u = useAuth().user!
  return (
    <DetailsCard>
      <DetailRow label="Name">{u.name ?? '—'}</DetailRow>
      <DetailRow label="Work email">{u.email}</DetailRow>
      {u.phone && <DetailRow label="Mobile number">{u.phone}</DetailRow>}
      {u.date_of_birth && <DetailRow label="Date of birth">{formatDob(u.date_of_birth)}</DetailRow>}
      {u.gender && <DetailRow label="Gender">{u.gender === 'custom' ? u.gender_custom || 'Custom' : u.gender === 'female' ? 'Female' : 'Male'}</DetailRow>}
      <DetailRow label="Company">{u.company?.name ?? 'Not added yet'}</DetailRow>
      {u.role && (
        <DetailRow label="Role" hint={u.role === 'superadmin' ? 'Transfer ownership from Settings → Team' : 'The company owner manages the team'}>
          {ROLE_LABELS[u.role]} <span className="text-muted-foreground">· {ROLE_HELP[u.role]}</span>
        </DetailRow>
      )}
      <DetailRow label="Show times in" hint="Applies to all dates and times">
        <TimeZoneSelect />
      </DetailRow>
    </DetailsCard>
  )
}

/** "1994-03-21" -> "21 March 1994" (a date only: no time zone shift) */
function formatDob(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}
