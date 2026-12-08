import { formatDistanceToNowStrict, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { AlertCircle, Link2, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/context/auth'
import type { Account } from '@/lib/api'
import { useChooseLinkedInPage, useConnectLinkedIn, useLinkedIn, useSyncLinkedIn } from '../queries'

/** Days before the connection ends from which the owner is reminded to connect again */
const WARN_DAYS = 14

const ago = (iso: string) => `${formatDistanceToNowStrict(parseISO(iso))} ago`

/** A page's connection to LinkedIn, in the LinkedIn pages table: status, Connect and Sync now. Connect again and
 * Disconnect are in the row's menu (PageMenu). */
export function LinkedInConnection({ account, choosing, onChoose }: { account: Account; choosing: boolean; onChoose: (open: boolean) => void }) {
  const { isOwner } = useAuth()
  const { data, isLoading } = useLinkedIn(account.id)
  const connect = useConnectLinkedIn()
  const sync = useSyncLinkedIn()

  if (isLoading || !data) return <span className="text-xs text-muted-foreground">…</span>

  const startConnect = () => connect.mutate(account.id, { onError: (e) => toast.error(e.message) })
  const connectButton = (label: string) =>
    isOwner && data.configured ? (
      <Button size="sm" variant="outline" onClick={startConnect} disabled={connect.isPending}>
        {connect.isPending ? <Loader2 className="animate-spin" /> : <Link2 />} {label}
      </Button>
    ) : null

  if (!data.connected) {
    return connectButton('Connect') ?? <span className="text-xs text-muted-foreground">Not connected</span>
  }

  if (data.choices?.length) {
    return (
      <>
        {isOwner ? (
          <Button size="sm" variant="outline" onClick={() => onChoose(true)}>
            Choose page
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Waiting for the owner to choose the page</span>
        )}
        {choosing && <ChoosePageDialog account={account} choices={data.choices} onClose={() => onChoose(false)} />}
      </>
    )
  }

  const running = data.sync_status === 'running' || sync.isPending
  const failed = data.sync_status === 'failed'
  const ending = data.days_left != null && data.days_left <= WARN_DAYS
  // Connected before the app could post: Post now needs LinkedIn's posting permission, given on connecting again
  const noPosting = !data.can_post && !ending
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0 text-xs">
        {running ? (
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Syncing…
          </span>
        ) : failed ? (
          <span className="inline-flex items-start gap-1.5 text-destructive">
            <AlertCircle className="mt-px size-3.5 shrink-0" /> {data.sync_error || 'The last sync failed.'}
          </span>
        ) : (
          <span className="text-muted-foreground">{data.last_synced_at ? `Synced ${ago(data.last_synced_at)}` : 'Connected'}</span>
        )}
        {noPosting && <p className="mt-0.5 text-muted-foreground">Posting not allowed yet</p>}
        {ending && (
          <p className="mt-0.5 text-warn-fg">
            {data.days_left === 0 ? 'Connection ends today' : `Connection ends in ${data.days_left} days`}
            {isOwner && ': connect again'}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {(ending || noPosting) && connectButton('Connect again')}
        <Button
          size="sm"
          variant="ghost"
          title="Sync now"
          aria-label="Sync now"
          disabled={running}
          onClick={() => sync.mutate({ accountId: account.id }, { onError: (e) => toast.error(e.message) })}
        >
          <RefreshCw className={running ? 'animate-spin' : undefined} />
        </Button>
      </div>
    </div>
  )
}

function ChoosePageDialog({ account, choices, onClose }: { account: Account; choices: { urn: string; name: string }[]; onClose: () => void }) {
  const choose = useChooseLinkedInPage()
  const pick = (urn: string) =>
    choose.mutate(
      { accountId: account.id, urn },
      {
        onSuccess: () => {
          toast.success(`${account.name} is connected. Its data is syncing.`)
          onClose()
        },
        onError: (e) => toast.error(e.message),
      },
    )
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Which LinkedIn page is {account.name}?</DialogTitle>
          <DialogDescription>Your LinkedIn account manages several pages.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {choices.map((c) => (
            <Button key={c.urn} variant="outline" className="h-10 justify-start" disabled={choose.isPending} onClick={() => pick(c.urn)}>
              {c.name}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
