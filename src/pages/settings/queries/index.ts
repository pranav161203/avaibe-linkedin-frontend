import { useEffect, useRef } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  chooseLinkedInPage,
  connectLinkedIn,
  createAccount,
  createMyCompany,
  deleteCompany,
  editPage,
  getAccounts,
  getAiStatus,
  getLinkedIn,
  getLinkedInUsage,
  disconnectLinkedIn,
  getCompanySetup,
  getMyCompany,
  getSettings,
  getTeam,
  inviteTeamMember,
  removePage,
  removeTeamMember,
  renewInvitation,
  resetSettings,
  revokeInvitation,
  saveSettings,
  setDefaultAccount,
  syncLinkedIn,
  transferOwnership,
  updateMyCompany,
  type AppSettings,
  type LinkedInStatus,
  type SettingsSection,
} from '@/lib/api'
import { queryClient } from '@/providers'

export const useGetAccounts = (enabled = true) => {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: getAccounts,
    enabled,
  })
}

export const useCreateAccount = () => {
  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  })
}

export const useEditPage = () => {
  return useMutation({
    mutationFn: editPage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  })
}

/** Everything may have shown the removed page's data: refresh all */
export const useRemovePage = () => {
  return useMutation({
    mutationFn: removePage,
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export const useDeleteCompany = () => {
  return useMutation({ mutationFn: deleteCompany })
}

/** Settings always belong to your own company */
export const useGetSettings = () => {
  return useQuery({
    queryKey: ['settings', 'mine'],
    queryFn: getSettings,
  })
}

export const useGetAiStatus = (accountId?: number) => {
  return useQuery({
    queryKey: ['settings', 'ai', accountId ?? null],
    queryFn: () => getAiStatus(accountId),
  })
}

type SaveSettingsArgs =
  | { section: 'segments'; body: AppSettings['current']['segments'] }
  | { section: 'performance'; body: AppSettings['current']['performance'] }
  | { section: 'brand'; body: AppSettings['current']['brand'] }
  | { section: 'market'; body: AppSettings['current']['market'] }
  | { section: SettingsSection; reset: true }

export const useSaveSettings = () => {
  return useMutation({
    mutationFn: (args: SaveSettingsArgs) =>
      'reset' in args ? resetSettings({ section: args.section }) : saveSettings(args as { section: SettingsSection; body: never }),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

const invalidateTeam = () => {
  queryClient.invalidateQueries({ queryKey: ['team'] })
  queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
  queryClient.invalidateQueries({ queryKey: ['company'] })
}

export const useGetTeam = () => {
  return useQuery({
    queryKey: ['team'],
    queryFn: getTeam,
  })
}

export const useInviteTeamMember = () => {
  return useMutation({
    mutationFn: inviteTeamMember,
    onSuccess: invalidateTeam,
  })
}

export const useRevokeInvitation = () => {
  return useMutation({
    mutationFn: revokeInvitation,
    onSuccess: invalidateTeam,
  })
}

export const useRenewInvitation = () => {
  return useMutation({
    mutationFn: renewInvitation,
    onSuccess: invalidateTeam,
  })
}

export const useRemoveTeamMember = () => {
  return useMutation({
    mutationFn: removeTeamMember,
    onSuccess: invalidateTeam,
  })
}

/** Hand the owner (super admin) role to an admin. Afterwards you are an admin, so everything is reloaded. */
export const useTransferOwnership = () => {
  return useMutation({
    mutationFn: transferOwnership,
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export const useSetDefaultAccount = () => {
  return useMutation({
    mutationFn: setDefaultAccount,
    onSuccess: () => {
      invalidateTeam()
      queryClient.invalidateQueries({ queryKey: ['company'] })
    },
  })
}

export const useGetMyCompany = () => {
  return useQuery({
    queryKey: ['company'],
    queryFn: getMyCompany,
  })
}

export const useGetCompanySetup = (enabled = true) => {
  return useQuery({
    queryKey: ['company', 'setup'],
    queryFn: getCompanySetup,
    enabled,
  })
}

export const useUpdateMyCompany = () => {
  return useMutation({
    mutationFn: updateMyCompany,
    onSuccess: invalidateTeam,
  })
}

/** A person without a company adds theirs and becomes its owner: everything they see changes */
export const useCreateMyCompany = () => {
  return useMutation({
    mutationFn: createMyCompany,
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

/** A page's LinkedIn connection. Polls while a sync runs; when it ends, every screen reloads its data. */
export const useLinkedIn = (accountId: number | null) => {
  const query = useQuery({
    queryKey: ['linkedin', accountId],
    queryFn: () => getLinkedIn(accountId!),
    enabled: accountId != null,
    refetchInterval: (q) => (q.state.data?.sync_status === 'running' ? 3000 : false),
  })
  const status = query.data?.sync_status
  const was = useRef(status)
  useEffect(() => {
    if (was.current === 'running' && status !== 'running') queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'linkedin' })
    was.current = status
  }, [status])
  return query
}

const setLinkedIn = (accountId: number) => (data: LinkedInStatus) => queryClient.setQueryData(['linkedin', accountId], data)

/** Sends the browser to LinkedIn; it comes back to Settings */
export const useConnectLinkedIn = () => {
  return useMutation({
    mutationFn: connectLinkedIn,
    onSuccess: ({ url }) => window.location.assign(url),
  })
}

export const useChooseLinkedInPage = () => {
  return useMutation({
    mutationFn: chooseLinkedInPage,
    onSuccess: (data, { accountId }) => {
      setLinkedIn(accountId)(data)
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

export const useSyncLinkedIn = () => {
  return useMutation({
    mutationFn: syncLinkedIn,
    onSuccess: (data, { accountId }) => setLinkedIn(accountId)(data),
  })
}

export const useDisconnectLinkedIn = () => {
  return useMutation({
    mutationFn: disconnectLinkedIn,
    onSuccess: (data, accountId) => setLinkedIn(accountId)(data),
  })
}

/** Refreshes every 30 seconds while open, and after every sync (see useLinkedIn) */
export const useLinkedInUsage = () => {
  return useQuery({
    queryKey: ['linkedin-usage'],
    queryFn: getLinkedInUsage,
    refetchInterval: 30_000,
  })
}
