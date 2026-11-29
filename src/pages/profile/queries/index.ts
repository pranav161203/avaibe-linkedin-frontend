import { useMutation, useQuery } from '@tanstack/react-query'
import { changePassword, deleteAccount, getSessions, signOutOtherSessions, signOutSession } from '@/lib/api'
import { queryClient } from '@/providers'

const SESSIONS_KEY = ['auth', 'sessions'] as const
const refreshSessions = () => queryClient.invalidateQueries({ queryKey: SESSIONS_KEY })

/** Where you are signed in */
export const useGetSessions = () => useQuery({ queryKey: SESSIONS_KEY, queryFn: getSessions })

export const useSignOutDevice = () => useMutation({ mutationFn: signOutSession, onSuccess: refreshSessions })

export const useSignOutOtherDevices = () => useMutation({ mutationFn: signOutOtherSessions, onSuccess: refreshSessions })

/** Also signs out your other devices */
export const useChangePassword = () => useMutation({ mutationFn: changePassword, onSuccess: refreshSessions })

export const useDeleteAccount = () => useMutation({ mutationFn: deleteAccount })
