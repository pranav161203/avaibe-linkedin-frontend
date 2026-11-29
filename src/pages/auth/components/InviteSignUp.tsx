import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ROLE_LABELS, useAuth } from '@/context/auth'
import { getInvitation, signup } from '@/lib/api'
import API_ENDPOINTS from '@/lib/apiConfig'
import { AuthShell, Field, FormError, OrDivider } from './AuthShell'
import { MicrosoftLogo } from './MicrosoftLogo'
import { PasswordChecklist } from './PasswordChecklist'
import { PasswordInput, passwordProblem } from './PasswordInput'
import { detailsToInput, EMPTY_DETAILS, PersonalDetailsFields, type DetailsErrors, type PersonalDetails } from './PersonalDetailsFields'

type Errors = DetailsErrors & { password?: string; confirm?: string }

/** Accepting an invitation: /signup?token=... from the link the company's owner shared. */
export function InviteSignUp({ token }: { token: string }) {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { me } = useAuth()
  const invite = useQuery({ queryKey: ['invitation', token], queryFn: () => getInvitation(token), enabled: !!token, retry: 0 })
  const [details, setDetails] = useState<PersonalDetails>(EMPTY_DETAILS)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)

  if (!token || invite.isError) {
    return (
      <AuthShell title="This invitation can’t be used">
        <FormError>{invite.error instanceof Error ? invite.error.message : 'This invitation link is incomplete. Open the full link from your invitation.'}</FormError>
        <Button className="mt-8 h-11 w-full" variant="outline" onClick={() => navigate('/signin')}>
          Go to sign in
        </Button>
      </AuthShell>
    )
  }
  if (!invite.data) {
    return (
      <AuthShell title="Join your team">
        <Skeleton className="mt-8 h-[420px] rounded-2xl" />
      </AuthShell>
    )
  }

  const inv = invite.data
  const clear = (field: keyof Errors) => {
    setServerError(null)
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const result = detailsToInput(details)
    const next: Errors = { ...(result.errors ?? {}) }
    const weak = passwordProblem(password)
    if (weak) next.password = weak
    if (!confirm) next.confirm = 'Confirm your password.'
    else if (confirm !== password) next.confirm = 'Passwords don’t match.'
    setErrors(next)
    if (!result.input || Object.values(next).some(Boolean)) return
    setBusy(true)
    setServerError(null)
    try {
      await signup({ ...result.input, token, password })
      // Only who-is-signed-in: refetching this (now used) invitation would show an error on the way out
      await qc.invalidateQueries({ queryKey: ['auth', 'me'] })
      navigate('/', { replace: true })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Your account could not be created. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title={`Join ${inv.company}`}
      subtitle={
        <>
          You’ve been invited as {ROLE_LABELS[inv.role] === 'Admin' ? 'an' : 'a'} <span className="font-medium text-foreground">{ROLE_LABELS[inv.role]}</span>. Set up your
          account to continue.
        </>
      }
    >
      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field label="Email address" htmlFor="email">
          <Input id="email" type="email" autoComplete="username" value={inv.email} readOnly className="h-11 bg-muted/50 text-muted-foreground" />
        </Field>
        <PersonalDetailsFields
          autoFocus
          value={details}
          errors={errors}
          onChange={(v, field) => {
            setDetails(v)
            clear(field)
          }}
        />
        <Field label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            className="h-11 bg-card"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              clear('password')
            }}
          />
          {!errors.password && <PasswordChecklist password={password} />}
        </Field>
        <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}>
          <PasswordInput
            id="confirm"
            autoComplete="new-password"
            aria-invalid={!!errors.confirm}
            className="h-11 bg-card"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value)
              clear('confirm')
            }}
          />
          {/* Only once they've typed as much as the password: no warning after the first keystroke */}
          {!errors.confirm && confirm.length >= password.length && confirm !== password && password && (
            <p role="alert" className="mt-1.5 text-xs text-bad-fg">
              Passwords don’t match.
            </p>
          )}
        </Field>
        {serverError && <FormError>{serverError}</FormError>}
        <Button type="submit" className="h-11 w-full text-[15px]" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Join {inv.company}
        </Button>
      </form>
      {me?.methods?.microsoft && (
        <>
          <OrDivider />
          <Button variant="outline" className="h-11 w-full" onClick={() => (window.location.href = API_ENDPOINTS.AUTH.MICROSOFT_URL)}>
            <MicrosoftLogo /> Continue with Microsoft
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">Use the Microsoft account for {inv.email}.</p>
        </>
      )}
      <p className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/signin" className="font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
