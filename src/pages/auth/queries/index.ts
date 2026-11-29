import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  acceptInvitation,
  checkPasswordReset,
  confirmRegistration,
  getInvitation,
  getMe,
  login,
  register,
  requestPasswordReset,
  resetPassword,
  signup,
} from '@/lib/api'

export const useGetMe = () => {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getMe,
    staleTime: 5 * 60_000,
    retry: 0,
  })
}

/** What an invitation link is for (no retry: a bad link stays bad) */
export const useGetInvitation = (token: string) => {
  return useQuery({ queryKey: ['invitation', token], queryFn: () => getInvitation(token), enabled: !!token, retry: 0 })
}

/** Whose password a reset link is for (no retry: a bad link stays bad) */
export const useGetPasswordReset = (token: string) => {
  return useQuery({ queryKey: ['password-reset', token], queryFn: () => checkPasswordReset(token), enabled: !!token, retry: 0 })
}

export const useLogin = () => useMutation({ mutationFn: login })

export const useRegister = () => useMutation({ mutationFn: register })

export const useConfirmRegistration = () => useMutation({ mutationFn: confirmRegistration })

/** Sign-up from an invitation link */
export const useSignup = () => useMutation({ mutationFn: signup })

export const useRequestPasswordReset = () => useMutation({ mutationFn: requestPasswordReset })

export const useResetPassword = () => useMutation({ mutationFn: resetPassword })

/** A signed-in person without a company joins the company that invited them: everything they see changes */
export const useAcceptInvitation = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: acceptInvitation, onSuccess: () => qc.invalidateQueries() })
}
