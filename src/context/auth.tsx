import { createContext, useContext, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { logout, ROLES, type Me, type Role } from '@/lib/api'
import { useGetMe } from '@/pages/auth/queries'

interface AuthCtx {
  me: Me | undefined
  isLoading: boolean
  error: Error | null
  user: NonNullable<Me['user']> | null
  signedIn: boolean
  /** can('admin'): anyone in a company. can('superadmin'): the company's owner. */
  can: (role: Role) => boolean
  isOwner: boolean
  /** False right after sign-up if the person skipped adding their company */
  hasCompany: boolean
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const { data: me, isLoading, error } = useGetMe()
  const user = me?.user ?? null

  const value: AuthCtx = {
    me,
    isLoading,
    error: error as Error | null,
    user,
    signedIn: !!user,
    can: (role) => !!user?.role && ROLES.indexOf(user.role) >= ROLES.indexOf(role),
    isOwner: user?.role === 'superadmin',
    hasCompany: !!user?.company,
    signOut: async () => {
      try {
        await logout()
      } catch {
        // The server couldn't be reached: the session ends there on its own; leave this device signed out anyway
      } finally {
        qc.clear()
        window.location.href = '/signin?signed_out=1'
      }
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

/** The stored role is "superadmin"; people see it as Owner */
export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  superadmin: 'Owner',
}

export const ROLE_HELP: Record<Role, string> = {
  admin: 'Posts, publishing, data, suggestions and leads',
  superadmin: 'Everything admins do, plus the team, LinkedIn pages and company settings',
}
