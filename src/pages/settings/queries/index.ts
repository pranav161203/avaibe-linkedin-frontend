import { useMutation, useQuery } from '@tanstack/react-query'
import {
  createAccount,
  createMyCompany,
  getAccounts,
  getClaudeStatus,
  getMyCompany,
  getSettings,
  getTeam,
  inviteTeamMember,
  removeTeamMember,
  renewInvitation,
  resetSettings,
  revokeInvitation,
  saveSettings,
  setDefaultAccount,
  transferOwnership,
  updateMyCompany,
  type AppSettings,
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

/** Settings always belong to your own company */
export const useGetSettings = () => {
  return useQuery({
    queryKey: ['settings', 'mine'],
    queryFn: getSettings,
  })
}

export const useGetClaudeStatus = () => {
  return useQuery({
    queryKey: ['settings', 'claude'],
    queryFn: getClaudeStatus,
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
