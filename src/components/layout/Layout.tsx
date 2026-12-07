import { Suspense, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Building2, Plus } from 'lucide-react'
import { AddCompanyDialog } from '@/components/company/AddCompanyDialog'
import { AddPageDialog } from '@/components/company/AddPageDialog'
import { PendingInvitations } from '@/components/company/PendingInvitations'
import { Button } from '@/components/ui/button'
import { PageLoading } from '@/components/layout/PageLoading'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { TopBar } from '@/components/layout/TopBar'
import { LinkedInAutoSync } from '@/components/layout/LinkedInAutoSync'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccount } from '@/context/account'
import { useAuth } from '@/context/auth'

const SETUP_PATHS = ['/settings', '/profile']

function NoAccountsYet({ canAdd }: { canAdd: boolean }) {
  const [adding, setAdding] = useState(false)
  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl border bg-card p-8 text-center">
      <Building2 className="mx-auto size-6 text-muted-foreground" />
      <h1 className="mt-4 text-xl font-semibold">Welcome to avaibe</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {canAdd
          ? 'Add your company’s LinkedIn page to start tracking posts, audience and results.'
          : 'Your company owner has not added a LinkedIn page yet. Check back once it has been set up.'}
      </p>
      {canAdd && (
        <>
          <Button className="mt-6 h-10" onClick={() => setAdding(true)}>
            <Plus /> Add a LinkedIn page
          </Button>
          <AddPageDialog open={adding} onClose={() => setAdding(false)} />
        </>
      )}
    </div>
  )
}

function NoCompanyYet() {
  const [adding, setAdding] = useState(false)
  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl border bg-card p-8 text-center">
      <Building2 className="mx-auto size-6 text-muted-foreground" />
      <h1 className="mt-4 text-xl font-semibold">Add your company</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Add your company to start tracking its LinkedIn pages, or join your team’s company if you have been invited.
      </p>
      <div className="mt-5 text-left">
        <PendingInvitations />
      </div>
      <Button className="mt-5 h-10" onClick={() => setAdding(true)}>
        <Plus /> Add company
      </Button>
      <AddCompanyDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  )
}

export function Layout() {
  const auth = useAuth()
  const { pathname } = useLocation()
  const { error, accounts, isLoading: accountsLoading } = useAccount()
  // A company that just signed up has no LinkedIn pages yet: everything except setting up shows a welcome instead
  const noCompany = auth.signedIn && !auth.hasCompany && !pathname.startsWith('/profile')
  const noAccounts = auth.signedIn && auth.hasCompany && !accountsLoading && !error && accounts.length === 0 && !SETUP_PATHS.some((p) => pathname.startsWith(p))

  if (auth.isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <Skeleton className="h-10 w-40" />
      </div>
    )
  }
  if (auth.error) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-lg border bg-card p-5 text-sm">
          <p className="font-medium">The application could not be loaded.</p>
          <p className="mt-1 text-muted-foreground">Try again shortly. If the problem persists, contact your administrator.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-3 text-sm font-medium underline underline-offset-2">
            Try again
          </button>
          {import.meta.env.DEV && (
            <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
              Dev only: the API at <code>/api</code> isn’t answering ({auth.error.message}). Start the backend (see the README).
            </p>
          )}
        </div>
      </div>
    )
  }
  if (!auth.signedIn) return <Navigate to="/signin" replace />

  return (
    <SidebarProvider>
      {!noCompany && <LinkedInAutoSync />}
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <header className="flex h-14 shrink-0 items-center px-4 md:px-8">
          <SidebarTrigger className="-ml-1 text-muted-foreground" />
          <TopBar />
        </header>
        <div key={pathname} className="page-enter flex-1 px-4 pb-10 md:px-8">
          {error ? (
            <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
              <p className="font-medium">Accounts could not be loaded.</p>
              <p className="mt-1 text-muted-foreground">Try again shortly.{import.meta.env.DEV && ` (${error.message})`}</p>
            </div>
          ) : noCompany ? (
            <NoCompanyYet />
          ) : noAccounts ? (
            <NoAccountsYet canAdd={auth.isOwner} />
          ) : (
            <Suspense fallback={<PageLoading />}>
              <Outlet />
            </Suspense>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
