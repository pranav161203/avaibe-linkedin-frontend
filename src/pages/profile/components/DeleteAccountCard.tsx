import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/common'
import { useAuth } from '@/context/auth'
import { useDeleteAccount } from '@/pages/profile/queries'
import { PasswordInput } from '@/components/PasswordInput'

/** Profile → Delete account. Permanent. For the company's owner it deletes the whole company too. */
export function DeleteAccountCard() {
  const { user, isOwner } = useAuth()
  const [open, setOpen] = useState(false)
  if (!user) return null
  const company = user.company?.name

  return (
    <Section
      icon={Trash2}
      title="Delete account"
      description={
        isOwner
          ? `Permanently delete your account and ${company}, including all of its data.`
          : 'Permanently delete your account. Your work stays with your company.'
      }
    >
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      {open && <DeleteDialog onClose={() => setOpen(false)} />}
    </Section>
  )
}

function DeleteDialog({ onClose }: { onClose: () => void }) {
  const { user, isOwner } = useAuth()
  const qc = useQueryClient()
  const deleteAccount = useDeleteAccount()
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const company = user?.company?.name ?? ''
  const hasPassword = !!user?.has_password
  const ready = !!password && (!isOwner || companyName.trim().toLowerCase() === company.trim().toLowerCase())

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    setBusy(true)
    setError(null)
    try {
      await deleteAccount.mutateAsync({ password, company_name: isOwner ? companyName.trim() : '' })
      qc.clear()
      window.location.href = '/signin?deleted=1'
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your account could not be deleted. Try again.')
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{isOwner ? `Delete your account and ${company}?` : 'Delete your account?'}</DialogTitle>
            <DialogDescription>This can’t be undone.</DialogDescription>
          </DialogHeader>

          {isOwner ? (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>
                <span className="text-foreground">{company}</span> and all of its LinkedIn pages, posts, leads, knowledge and settings are deleted.
              </li>
              <li>Everyone else in the company loses access and is signed out.</li>
              <li>To keep the company, transfer ownership in Settings → Team first. To delete only the company, use Settings → General.</li>
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Your account is deleted and you are signed out everywhere. Posts and other work you created stay with your company.</p>
          )}

          <input type="email" name="username" autoComplete="username" value={user?.email ?? ''} readOnly hidden />
          {isOwner && (
            <div className="space-y-1.5">
              <Label htmlFor="del-company">
                <span>
                  Type <span className="font-semibold">{company}</span> to confirm
                </span>
              </Label>
              <Input id="del-company" autoComplete="off" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="del-password">{hasPassword ? 'Your password' : 'Your email address'}</Label>
            {hasPassword ? (
              <PasswordInput id="del-password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            ) : (
              <Input id="del-password" type="email" autoComplete="off" placeholder={user?.email} value={password} onChange={(e) => setPassword(e.target.value)} />
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-bad-fg">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={!ready || busy}>
              {busy && <Loader2 className="animate-spin" />} {isOwner ? 'Delete account and company' : 'Delete account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
