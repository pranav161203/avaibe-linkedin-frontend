import { useMutation, useQuery } from '@tanstack/react-query'
import { deletePlannedPost, getPlannedPosts, importPlan, markPlannedPosted, plannedPostAction } from '@/lib/api'
import { queryClient } from '@/providers'

export const invalidatePlanned = (accountId: number) => {
  queryClient.invalidateQueries({ queryKey: ['planned', accountId] })
  queryClient.invalidateQueries({ queryKey: ['posts'] })
  queryClient.invalidateQueries({ queryKey: ['analytics', accountId] })
  queryClient.invalidateQueries({ queryKey: ['calendar', accountId] })
  // A post saved from an AI idea moves the idea to Tracking
  queryClient.invalidateQueries({ queryKey: ['decisions', accountId] })
  queryClient.invalidateQueries({ queryKey: ['suggestion-records', accountId] })
}

export const useGetPlannedPosts = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['planned', accountId],
    queryFn: () => getPlannedPosts(accountId!),
    enabled: !!accountId,
    refetchInterval: 30_000,
  })
}

export const useApprovePlannedPost = (accountId: number, id: number) => {
  return useMutation({
    mutationFn: ({ now, auto }: { now: boolean; auto: boolean }) => plannedPostAction({ id, action: 'approve', now, auto }),
    onSettled: () => invalidatePlanned(accountId),
  })
}

export const useUnapprovePlannedPost = (accountId: number, id: number) => {
  return useMutation({
    mutationFn: () => plannedPostAction({ id, action: 'unapprove' }),
    onSettled: () => invalidatePlanned(accountId),
  })
}

export const useDeletePlannedPost = (accountId: number, id: number) => {
  return useMutation({
    mutationFn: () => deletePlannedPost(id),
    onSettled: () => invalidatePlanned(accountId),
  })
}

export const useMarkPlannedPosted = (accountId: number, id: number) => {
  return useMutation({
    mutationFn: (postUrl: string) => markPlannedPosted({ id, postUrl }),
    onSettled: () => invalidatePlanned(accountId),
  })
}

/** The Excel plan: checked first (confirm=false), then imported as drafts (confirm=true) */
export const useImportPlan = (accountId: number) => {
  return useMutation({
    mutationFn: ({ file, confirm }: { file: File; confirm: boolean }) => importPlan({ accountId, file, confirm }),
    onSuccess: (_r, { confirm }) => {
      if (confirm) invalidatePlanned(accountId)
    },
  })
}
