import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'
import { useConfirmRegistration } from './queries'
import { AuthShell } from './components/AuthShell'
import { FormError } from '@/components/FormField'

type Outcome = { kind: 'working' } | { kind: 'already' } | { kind: 'invalid'; message: string }

/** The emailed confirmation link: /verify-email?token=...
 * Opening it confirms the email, signs the person in and goes on to sign-up page 2 (the company).
 * If the link was already used (for example an email security scanner opened it first), they sign in instead. */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { mutateAsync: confirm } = useConfirmRegistration()
  const [outcome, setOutcome] = useState<Outcome>(token ? { kind: 'working' } : { kind: 'invalid', message: 'This confirmation link is incomplete. Open the full link from the email.' })
  const started = useRef(false) // the link works once: never send it twice (React runs effects twice in development)

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    confirm(token)
      .then(async () => {
        await qc.invalidateQueries({ queryKey: ['auth', 'me'] })
        navigate('/welcome/company', { replace: true })
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 409) setOutcome({ kind: 'already' })
        else setOutcome({ kind: 'invalid', message: err instanceof Error ? err.message : 'This confirmation link is invalid or has expired.' })
      })
  }, [token, navigate, qc, confirm])

  if (outcome.kind === 'working') {
    return (
      <AuthShell step={1} title="Confirming your email">
        <div className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> One moment…
        </div>
      </AuthShell>
    )
  }

  if (outcome.kind === 'already') {
    return (
      <AuthShell title="Your email is confirmed" subtitle="Sign in to continue.">
        <Button className="mt-8 h-11 w-full" onClick={() => navigate('/signin', { replace: true })}>
          Sign in
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="This link can’t be used">
      <FormError>{outcome.message}</FormError>
      <Button className="mt-8 h-11 w-full" onClick={() => navigate('/signup')}>
        Create an account
      </Button>
      <Button variant="ghost" className="mt-3 h-11 w-full" onClick={() => navigate('/signin')}>
        Back to sign in
      </Button>
    </AuthShell>
  )
}
