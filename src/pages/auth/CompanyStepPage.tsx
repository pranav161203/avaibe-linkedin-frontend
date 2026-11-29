import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AddCompanyForm } from '@/components/company/AddCompanyForm'
import { PendingInvitations } from '@/components/company/PendingInvitations'
import { useAuth } from '@/context/auth'
import { AuthShell } from './components/AuthShell'

/** Sign-up page 2: the company. Skipping is fine: "Add company" stays in the sidebar switcher and the profile menu. */
export function CompanyStepPage() {
  const { signedIn, hasCompany, isLoading, user } = useAuth()
  const navigate = useNavigate()
  const home = () => navigate('/', { replace: true })

  if (isLoading) {
    return (
      <AuthShell step={2} title="Add your company">
        <Skeleton className="mt-8 h-72 rounded-2xl" />
      </AuthShell>
    )
  }
  if (!signedIn) return <Navigate to="/signin" replace />
  if (hasCompany) return <Navigate to="/" replace />

  return (
    <AuthShell
      step={2}
      title={`Welcome, ${user?.first_name || user?.name || 'there'}`}
      subtitle="Add your company to start tracking its LinkedIn pages. You’ll be its owner and can invite your colleagues."
    >
      <div className="mt-8 space-y-6">
        <PendingInvitations onJoined={home} />
        <AddCompanyForm
          submitLabel="Continue"
          onCreated={home}
          secondary={
            <Button type="button" variant="outline" className="h-11 w-full" onClick={home}>
              Skip for now
            </Button>
          }
        />
      </div>
    </AuthShell>
  )
}
