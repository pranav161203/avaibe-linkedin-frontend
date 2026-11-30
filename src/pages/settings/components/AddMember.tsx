import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/common'
import type { Invitation } from '@/lib/api'
import { useInviteTeamMember } from '@/pages/settings/queries'
import { isEmail } from '@/lib/validation'

/** Invite an admin: makes a one-time sign-up link (no account exists until they open it). Owner only. */
export function AddMember({ emailEnabled, onInvited }: { emailEnabled: boolean; onInvited: (inv: Invitation) => void }) {
  const [email, setEmail] = useState('')
  const invite = useInviteTeamMember()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!isEmail(email)) return toast.error('Enter a valid email address.')
    invite.mutate(
      { email: email.trim() },
      {
        onSuccess: (inv) => {
          toast.success(inv.email_sent ? `Invitation emailed to ${inv.email}` : `Invitation created for ${inv.email}`)
          onInvited(inv)
          setEmail('')
        },
        onError: (e) => toast.error(e.message),
      },
    )
  }

  return (
    <Section
      icon={Send}
      title="Invite an admin"
      description={
        emailEnabled
          ? 'An invitation email with a sign-up link will be sent. The link expires in 7 days.'
          : 'An invitation link will be generated for you to share. It expires in 7 days.'
      }
    >
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
        <div className="min-w-64 flex-1">
          <Label className="mb-1.5 block">Work email</Label>
          <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
        </div>
        <Button type="submit" disabled={invite.isPending}>
          <Send /> {emailEnabled ? 'Send invitation' : 'Create invitation link'}
        </Button>
      </form>
    </Section>
  )
}
