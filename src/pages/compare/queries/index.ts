import { useMutation, useQueries, useQuery } from '@tanstack/react-query'
import { comparePosts, getPost, getPostAssistStatus, type CheckpointQ } from '@/lib/api'
import { queryClient } from '@/providers'

export const useGetPostsByIds = (ids: number[]) => {
  return useQueries({ queries: ids.map((id) => ({ queryKey: ['post', id], queryFn: () => getPost(id) })) })
}

export const useGetCompareStatus = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['post-assist', accountId],
    queryFn: () => getPostAssistStatus(accountId!),
    enabled: !!accountId,
    staleTime: 30_000,
  })
}

export const useComparePosts = () => {
  return useMutation({
    mutationFn: (body: { account_id: number; post_ids: number[]; checkpoint: CheckpointQ }) => comparePosts(body),
    onSettled: (_data, _error, body) => {
      queryClient.invalidateQueries({ queryKey: ['post-assist', body.account_id] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'ai'] })
    },
  })
}
