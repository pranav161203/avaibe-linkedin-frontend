import { useMutation, useQuery } from '@tanstack/react-query'
import { checkSuggestions, generateIdeas, getDecisions, findTrends, getIdeas, getTrends, getSimilarPosts, getSuggestionRecords, getSuggestions, saveDecision, saveVerdict, type DecisionStatus } from '@/lib/api'
import { queryClient } from '@/providers'

export const useGetSuggestions = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['analytics', accountId, 'suggestions'],
    queryFn: () => getSuggestions({ account_id: accountId! }),
    enabled: !!accountId,
  })
}

export const useGetDecisions = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['decisions', accountId],
    queryFn: () => getDecisions(accountId!),
    enabled: !!accountId,
  })
}

export const useGetTrends = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['trends', accountId],
    queryFn: () => getTrends(accountId!),
    enabled: !!accountId,
    refetchInterval: (q) => (q.state.data?.running ? 5_000 : false),
  })
}

export const useFindTrends = (accountId: number) => {
  return useMutation({
    mutationFn: () => findTrends(accountId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['trends', accountId] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'ai'] })
    },
  })
}

export const useGetIdeas = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['ideas', accountId],
    queryFn: () => getIdeas(accountId!),
    enabled: !!accountId,
    refetchInterval: (q) => (q.state.data?.running ? 5_000 : false),
  })
}

export const useGetSimilarPosts = (accountId: number | undefined, queries: { key: string; text: string; topic?: string | null }[]) => {
  return useQuery({
    queryKey: ['similar', accountId, queries],
    queryFn: () => getSimilarPosts({ account_id: accountId!, queries }),
    enabled: !!accountId && queries.length > 0,
    staleTime: 5 * 60_000,
  })
}

export const useSaveDecision = (accountId: number) => {
  return useMutation({
    mutationFn: (b: { key: string; status: DecisionStatus | null; title: string; area: string }) => saveDecision({ account_id: accountId, ...b }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decisions', accountId] })
      queryClient.invalidateQueries({ queryKey: ['suggestion-records', accountId] })
    },
  })
}

/** Sends the suggestions on the page now; the app moves the followed or resolved ones to Tracking */
export const useCheckSuggestions = (accountId: number | undefined) => {
  return useMutation({
    mutationFn: (items: { key: string; title: string; area: string }[]) => checkSuggestions({ account_id: accountId!, items }),
    onSuccess: ({ moved }) => {
      if (!moved) return
      queryClient.invalidateQueries({ queryKey: ['decisions', accountId] })
      queryClient.invalidateQueries({ queryKey: ['suggestion-records', accountId] })
    },
  })
}

export const useSuggestionRecords = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['suggestion-records', accountId],
    queryFn: () => getSuggestionRecords(accountId!),
    enabled: !!accountId,
  })
}

export const useSaveVerdict = (accountId: number) => {
  return useMutation({
    mutationFn: saveVerdict,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suggestion-records', accountId] }),
  })
}

export const useGenerateIdeas = (accountId: number) => {
  return useMutation({
    mutationFn: (focus: string | null) => generateIdeas({ account_id: accountId, focus }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas', accountId] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'ai'] })
    },
  })
}
