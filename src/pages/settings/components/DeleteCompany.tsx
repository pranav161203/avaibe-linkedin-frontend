import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2, Trash2 } from 'lucide-react'
import { Section } from '@/components/common'
import { PasswordInput } from '@/components/PasswordInput'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/auth'
import { useDeleteCompany } from '../queries'

/** Settings → General, owner only: delete the company and everything in it. The owner keeps their own account. */
export function DeleteCompany() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const company = user?.company?.name ?? 'the company'
  return (
    <Section icon={Trash2} title="Delete company" description={`Permanently delete ${company} and all of its data. Your own account stays.`}>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete company
      </Button>
      {open && <DeleteCompanyDialog onClose={() => setOpen(false)} />}
    </Section>
  )
}

function DeleteCompanyDialog({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const qc = useQueryClient()
  const del = useDeleteCompany()
  const [companyName, setCompanyName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const company = user?.company?.name ?? ''
  const hasPassword = !!user?.has_password
  const ready = !!password && companyName.trim().toLowerCase() === company.trim().toLowerCase()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    setError(null)
    del.mutate(
      { password, company_name: companyName.trim() },
      {
        onSuccess: () => {
          qc.clear()
          window.location.href = '/welcome/company'
        },
        onError: (err) => setError(err.message),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !del.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Delete {company}?</DialogTitle>
            <DialogDescription>This can’t be undone.</DialogDescription>
          </DialogHeader>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>All of its LinkedIn pages, posts, leads, knowledge and settings are deleted.</li>
            <li>Everyone else in the company loses access and is signed out.</li>
            <li>You stay signed in and can add a new company.</li>
          </ul>
          <input type="email" name="username" autoComplete="username" value={user?.email ?? ''} readOnly hidden />
          <div className="space-y-1.5">
            <Label htmlFor="delco-name">
              <span>
                Type <span className="font-semibold">{company}</span> to confirm
              </span>
            </Label>
            <Input id="delco-name" autoComplete="off" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="delco-password">{hasPassword ? 'Your password' : 'Your email address'}</Label>
            {hasPassword ? (
              <PasswordInput id="delco-password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            ) : (
              <Input
                id="delco-password"
                type="email"
                autoComplete="off"
                placeholder={user?.email}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}
          </div>
          {error && (
            <p role="alert" className="text-sm text-bad-fg">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={del.isPending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={!ready || del.isPending}>
              {del.isPending && <Loader2 className="animate-spin" />} Delete company
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
