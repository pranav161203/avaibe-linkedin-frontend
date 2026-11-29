import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/context/auth'
import { useRegister } from './queries'
import type { LinkRequested } from '@/types/api'
import { AuthShell } from './components/AuthShell'
import { Field, FormError } from '@/components/FormField'
import { DevLink } from './components/DevLink'
import { InviteSignUp } from './components/InviteSignUp'
import { PasswordChecklist } from '@/components/PasswordChecklist'
import { PasswordInput } from '@/components/PasswordInput'
import { passwordProblem } from '@/lib/password'
import { detailsToInput, EMPTY_DETAILS, PersonalDetailsFields, type DetailsErrors, type PersonalDetails } from './components/PersonalDetailsFields'
import { EMAIL } from './constants'

/** /signup?token=... accepts an invitation; plain /signup creates a new account (page 1: personal details). */
export function SignUpPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  if (token) return <InviteSignUp token={token} />
  return <CreateAccount />
}

type Errors = DetailsErrors & { email?: string; password?: string; confirm?: string }

function CreateAccount() {
  const register = useRegister()
  const { me, signedIn, isLoading } = useAuth()
  const navigate = useNavigate()
  const [details, setDetails] = useState<PersonalDetails>(EMPTY_DETAILS)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [sent, setSent] = useState<LinkRequested | null>(null)

  if (isLoading) {
    return (
      <AuthShell step={1} title="Create your account">
        <Skeleton className="mt-8 h-[480px] rounded-2xl" />
      </AuthShell>
    )
  }
  if (signedIn) return <Navigate to="/" replace />
  if (!me?.methods?.signup) {
    return (
      <AuthShell title="Create your account" subtitle="New accounts are created by invitation. Ask your company’s owner to invite you.">
        <Button variant="outline" className="mt-8 h-11 w-full" onClick={() => navigate('/signin')}>
          Back to sign in
        </Button>
      </AuthShell>
    )
  }

  const clear = (field: keyof Errors) => {
    setServerError(null)
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const result = detailsToInput(details)
    const next: Errors = { ...(result.errors ?? {}) }
    if (!EMAIL.test(email.trim())) next.email = 'Enter a valid email address.'
    const weak = passwordProblem(password)
    if (weak) next.password = weak
    if (!confirm) next.confirm = 'Confirm your password.'
    else if (confirm !== password) next.confirm = 'Passwords don’t match.'
    setErrors(next)
    if (!result.input || Object.values(next).some(Boolean)) return
    setBusy(true)
    setServerError(null)
    try {
      setSent(await register.mutateAsync({ ...result.input, email: email.trim(), password }))
      setPassword('')
      setConfirm('')
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Your account could not be created. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <AuthShell step={1} title="Check your email" subtitle="Confirm your email address to continue.">
        <div className="mt-8 flex gap-3 rounded-2xl border bg-card px-5 py-4 text-sm">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="leading-relaxed">
            We sent a confirmation link to <b>{email.trim()}</b>. Open it to confirm your email, then add your company. The link expires in 24 hours.
          </p>
        </div>
        <DevLink href={sent.dev_link} label="Open the confirmation link" />
        <p className="mt-4 text-xs text-muted-foreground">Can’t find it? Check your spam or junk folder.</p>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-11 bg-card" onClick={() => setSent(null)}>
            Change email
          </Button>
          <Button variant="ghost" className="h-11 bg-card" onClick={() => navigate('/signin')}>
            Back to sign in
          </Button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell step={1} title="Create your account" subtitle="Tell us about yourself. You’ll add your company next.">
      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <PersonalDetailsFields
          autoFocus
          value={details}
          errors={errors}
          onChange={(v, field) => {
            setDetails(v)
            clear(field)
          }}
        />
        <Field label="Email address" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="name@company.com"
            aria-invalid={!!errors.email}
            className="h-11 bg-card"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              clear('email')
            }}
          />
        </Field>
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
          {busy && <Loader2 className="animate-spin" />} Create account
        </Button>
      </form>
      <p className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/signin" className="font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
