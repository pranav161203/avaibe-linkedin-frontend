import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/auth'
import { useLogin } from './queries'
import API_ENDPOINTS from '@/lib/api-config'
import { AuthShell, OrDivider } from './components/AuthShell'
import { FormError } from '@/components/FormField'
import { MicrosoftLogo } from './components/MicrosoftLogo'
import { PasswordInput } from '@/components/PasswordInput'
import { ERRORS } from './constants'
import { isEmail } from '@/lib/validation'

export function SignInPage() {
  const { signedIn, isLoading, me } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const error = params.get('error')
  const detail = params.get('message')

  if (!isLoading && signedIn && !params.get('signed_out')) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isEmail(email)) return setFormError('Enter a valid email address.')
    if (!password) return setFormError('Enter your password.')
    setBusy(true)
    setFormError(null)
    try {
      await login.mutateAsync({ email: email.trim(), password })
      setPassword('')
      await qc.invalidateQueries()
      navigate('/', { replace: true })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Sign-in failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your account.">
      {params.get('signed_out') && !error && <p className="mt-4 rounded-md bg-muted px-3 py-2 text-sm">You have been signed out.</p>}
      {params.get('deleted') && <p className="mt-4 rounded-md bg-muted px-3 py-2 text-sm">Your account has been deleted.</p>}
      {error && (
        <FormError>
          {ERRORS[error] ?? 'Sign-in failed. Try again.'}
          {detail && <div className="mt-1 text-xs opacity-80">{detail}</div>}
        </FormError>
      )}

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="email">Work email</Label>
          <Input className="h-11 bg-card"
            id="email"
            type="email"
            autoComplete="username"
            autoFocus
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setFormError(null)
            }}
            placeholder="name@company.com"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="password">Password</Label>
            {me?.methods?.password_reset && (
              <Link to="/forgot-password" className="text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
                Forgot password?
              </Link>
            )}
          </div>
          <PasswordInput className="h-11 bg-card"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setFormError(null)
            }}
          />
        </div>
        {formError && <FormError>{formError}</FormError>}
        <Button type="submit" className="h-11 w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Sign in
        </Button>
      </form>

      {me?.methods?.microsoft && (
        <>
          <OrDivider />
          <Button variant="outline" className="h-11 w-full" onClick={() => (window.location.href = API_ENDPOINTS.AUTH.MICROSOFT_URL)}>
            <MicrosoftLogo /> Sign in with Microsoft
          </Button>
        </>
      )}
      {me?.methods?.signup ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don’t have an account?{' '}
          <Link to="/signup" className="font-medium text-foreground underline-offset-2 hover:underline">
            Create an account
          </Link>
        </p>
      ) : (
        <p className="mt-5 text-center text-xs text-muted-foreground">
          Access is by invitation only. To join, use the invitation link from your administrator.
        </p>
      )}
    </AuthShell>
  )
}
