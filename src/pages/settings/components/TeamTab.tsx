import { useState } from 'react'
import { toast } from 'sonner'
import { Clock, Crown, RefreshCw, Star, Trash2, Users, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Section, SimpleSelect } from '@/components/common'
import { ROLE_HELP, ROLE_LABELS, useAuth } from '@/context/auth'
import { useAccount } from '@/context/account'
import { useTz } from '@/context/timezone'
import { ROLES, type Invitation, type TeamMember } from '@/lib/api'
import { AddMember } from './AddMember'
import { InviteLink } from './InviteLink'
import { TransferOwnershipDialog } from './TransferOwnershipDialog'
import {
  useGetTeam,
  useRemoveTeamMember,
  useRenewInvitation,
  useRevokeInvitation,
  useSetDefaultAccount,
} from '@/pages/settings/queries'

/**
 * The company's team: its owner (the one super admin) and its admins.
 * Only the owner invites and removes admins, and hands ownership to an admin (they then become an admin).
 */
export function TeamTab() {
  const { isOwner, user } = useAuth()
  const tz = useTz()
  const { accounts } = useAccount()
  const { data, isLoading } = useGetTeam()
  const remove = useRemoveTeamMember()
  const setDefault = useSetDefaultAccount()
  const revoke = useRevokeInvitation()
  const renew = useRenewInvitation()
  const [shown, setShown] = useState<Invitation | null>(null)
  const [handOver, setHandOver] = useState<TeamMember | null>(null)
  const onError = (e: Error) => toast.error(e.message)

  if (isLoading || !data) return <Skeleton className="h-64" />

  // The owner first, then admins by email
  const members = [...data.members].sort((a, b) => (a.role === b.role ? a.email.localeCompare(b.email) : a.role === 'superadmin' ? -1 : 1))

  return (
    <div className="space-y-4">
      <Section icon={Users} title="Members" description={`Everyone here can sign in and work with ${data.company.name}’s LinkedIn pages.`}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Person</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Last sign-in</TableHead>
              {isOwner && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => {
              const isMe = user?.id === m.id
              const owner = m.role === 'superadmin'
              return (
                <TableRow key={m.id} className={m.active ? '' : 'opacity-60'}>
                  <TableCell>
                    <div className="font-medium">{m.name ?? '—'}</div>
                    <div className="text-xs text-muted-foreground">
                      {m.email} {isMe && <Badge variant="outline">you</Badge>} {!m.active && <Badge variant="outline">Deactivated</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${owner ? 'bg-primary/10 text-primary' : 'bg-muted'}`}
                    >
                      {owner && <Crown className="size-3" />}
                      {ROLE_LABELS[m.role]}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{m.last_login_at ? tz.dateTime(m.last_login_at) : 'Never'}</TableCell>
                  {isOwner && (
                    <TableCell className="text-right">
                      {!owner && (
                        <span className="inline-flex gap-1">
                          <Button size="xs" variant="ghost" disabled={!m.active} onClick={() => setHandOver(m)}>
                            <Crown /> Transfer ownership
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Remove ${m.email}`}
                            title="Remove from the company"
                            onClick={() => {
                              if (window.confirm(`Remove ${m.email} from ${data.company.name}? They will be signed out of all sessions.`))
                                remove.mutate(m.id, { onSuccess: () => toast.success('Member removed'), onError })
                            }}
                          >
                            <Trash2 />
                          </Button>
                        </span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        {isOwner && data.invitations.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-medium">
              <Clock className="size-4 text-muted-foreground" /> Pending invitations
            </div>
            <ul className="divide-y rounded-lg border">
              {data.invitations.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                  <span className="font-medium">{i.email}</span>
                  <Badge variant="outline">{ROLE_LABELS.admin}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {i.invited_by && <>by {i.invited_by} · </>}
                    {i.emailed_at && <>emailed {tz.dateTime(i.emailed_at)} · </>}
                    link valid until {i.expires_at ? tz.dateTime(i.expires_at) : '—'}
                  </span>
                  <span className="ml-auto flex gap-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => renew.mutate(i.id, { onSuccess: (inv) => setShown(inv), onError })}
                      title="Generate a new link. The current link will stop working."
                    >
                      <RefreshCw /> Regenerate link
                    </Button>
                    <Button size="xs" variant="ghost" onClick={() => revoke.mutate(i.id, { onSuccess: () => toast.success('Invitation revoked'), onError })}>
                      <X /> Revoke
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="mt-4 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
          {ROLES.map((r) => (
            <li key={r}>
              <b className="text-foreground">{ROLE_LABELS[r]}:</b> {ROLE_HELP[r]}
            </li>
          ))}
        </ul>
      </Section>

      {isOwner && shown?.token && <InviteLink invitation={shown} emailEnabled={!!data.email_enabled} onClose={() => setShown(null)} />}
      {isOwner && <AddMember emailEnabled={!!data.email_enabled} onInvited={setShown} />}

      {isOwner && accounts.length > 0 && (
        <Section icon={Star} title="Default LinkedIn page" description="The page the app opens on for everyone in the company.">
          <SimpleSelect
            label="Page"
            value={data.default_account_id ? String(data.default_account_id) : ''}
            onChange={(v) => setDefault.mutate(Number(v), { onSuccess: () => toast.success('Default page saved'), onError })}
            options={accounts.map((a) => ({ value: String(a.id), label: a.name }))}
            className="min-w-56"
          />
        </Section>
      )}

      {handOver && <TransferOwnershipDialog member={handOver} companyName={data.company.name} onClose={() => setHandOver(null)} />}
    </div>
  )
}
