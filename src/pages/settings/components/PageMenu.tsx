import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Link2, Loader2, MoreHorizontal, Pencil, Trash2, Unlink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Field, FormError } from '@/components/FormField'
import { LinkedInPageInput } from '@/components/LinkedInPageInput'
import type { Account } from '@/lib/api'
import { linkedInPageName, linkedInPageUrl } from '@/lib/linkedin'
import { useConnectLinkedIn, useDisconnectLinkedIn, useEditPage, useLinkedIn, useRemovePage } from '../queries'

/** The owner's actions for one page in the LinkedIn pages table: edit it, its LinkedIn connection, remove it. */
export function PageMenu({ account, last }: { account: Account; last: boolean }) {
  const { data } = useLinkedIn(account.id)
  const connect = useConnectLinkedIn()
  const [open, setOpen] = useState<'edit' | 'disconnect' | 'remove' | null>(null)
  const connected = !!data?.connected

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size="sm" variant="ghost" aria-label={`More for ${account.name}`} />}>
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onClick={() => setOpen('edit')}>
            <Pencil /> Edit page
          </DropdownMenuItem>
          {connected && data?.configured && (
            <DropdownMenuItem onClick={() => connect.mutate(account.id, { onError: (e) => toast.error(e.message) })}>
              <Link2 /> Connect again
            </DropdownMenuItem>
          )}
          {connected && (
            <DropdownMenuItem onClick={() => setOpen('disconnect')}>
              <Unlink /> Disconnect from LinkedIn
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={last} onClick={() => setOpen('remove')}>
            <Trash2 /> {last ? 'Remove page (the only one)' : 'Remove page'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {open === 'edit' && <EditPageDialog account={account} onClose={() => setOpen(null)} />}
      {open === 'disconnect' && <DisconnectDialog account={account} onClose={() => setOpen(null)} />}
      {open === 'remove' && <RemovePageDialog account={account} onClose={() => setOpen(null)} />}
    </>
  )
}

function EditPageDialog({ account, onClose }: { account: Account; onClose: () => void }) {
  const edit = useEditPage()
  const [name, setName] = useState(account.name)
  const [link, setLink] = useState(linkedInPageName(account.linkedin_url ?? ''))
  const [errors, setErrors] = useState<{ name?: string; link?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Enter the page name.'
    const url = linkedInPageUrl(link)
    if (url === null) next.link = 'Enter the page’s LinkedIn link.'
    else if (url === false) next.link = 'Enter the name from the LinkedIn link, for example avaibe.'
    setErrors(next)
    if (Object.keys(next).length || !url) return
    edit.mutate(
      { id: account.id, name: name.trim(), linkedin_url: url },
      {
        onSuccess: () => {
          toast.success('Page saved')
          onClose()
        },
        onError: (err) => setServerError(err.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit page</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Page name" htmlFor="edit_page_name" error={errors.name}>
            <Input
              id="edit_page_name"
              aria-invalid={!!errors.name}
              className="h-11 bg-card"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setErrors((x) => ({ ...x, name: undefined }))
              }}
            />
          </Field>
          <Field label="LinkedIn link" htmlFor="edit_page_link" error={errors.link}>
            <LinkedInPageInput
              id="edit_page_link"
              value={link}
              invalid={!!errors.link}
              onChange={(v) => {
                setLink(v)
                setErrors((x) => ({ ...x, link: undefined }))
              }}
            />
          </Field>
          {serverError && <FormError>{serverError}</FormError>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={edit.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={edit.isPending}>
              {edit.isPending && <Loader2 className="animate-spin" />} Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DisconnectDialog({ account, onClose }: { account: Account; onClose: () => void }) {
  const disconnect = useDisconnectLinkedIn()
  const confirm = () =>
    disconnect.mutate(account.id, {
      onSuccess: () => {
        toast.success(`${account.name} is disconnected from LinkedIn`)
        onClose()
      },
      onError: (e) => toast.error(e.message),
    })
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Disconnect {account.name} from LinkedIn?</DialogTitle>
          <DialogDescription>The app stops syncing this page. Data already synced stays.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={disconnect.isPending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={disconnect.isPending}>
            {disconnect.isPending ? <Loader2 className="animate-spin" /> : <Unlink />} Disconnect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RemovePageDialog({ account, onClose }: { account: Account; onClose: () => void }) {
  const remove = useRemovePage()
  const [typed, setTyped] = useState('')
  const [error, setError] = useState<string | null>(null)
  const ready = typed.trim().toLowerCase() === account.name.trim().toLowerCase()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    remove.mutate(account.id, {
      onSuccess: () => {
        toast.success(`${account.name} removed`)
        onClose()
      },
      onError: (err) => setError(err.message),
    })
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !remove.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Remove {account.name}?</DialogTitle>
            <DialogDescription>
              Its posts and their numbers, leads, publishing queue and LinkedIn connection are deleted. This can’t be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="remove-page-name">
              <span>
                Type <span className="font-semibold">{account.name}</span> to confirm
              </span>
            </Label>
            <Input id="remove-page-name" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
          </div>
          {error && (
            <p role="alert" className="text-sm text-bad-fg">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={remove.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={!ready || remove.isPending}>
              {remove.isPending ? <Loader2 className="animate-spin" /> : <Trash2 />} Remove page
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
