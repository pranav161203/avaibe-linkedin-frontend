import { useMutation, useQuery } from '@tanstack/react-query'
import {
  createDraftFromIdea,
  deleteExperiment,
  generateIdeas,
  getDecisions,
  getExperiments,
  findTrends,
  getIdeas,
  getTrends,
  getSimilarPosts,
  getSuggestions,
  saveDecision,
  setExperimentPosts,
  startExperiment,
  stopExperiment,
  type DecisionStatus,
  type ExperimentWeeks,
} from '@/lib/api'
import { queryClient } from '@/providers'

/** Tests ("Try it") on this page's suggestions and ideas, newest first */
export const useGetExperiments = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['experiments', accountId],
    queryFn: () => getExperiments(accountId!),
    enabled: !!accountId,
  })
}

const refreshExperiments = (accountId: number) => queryClient.invalidateQueries({ queryKey: ['experiments', accountId] })

export const useStartExperiment = (accountId: number) => {
  return useMutation({
    mutationFn: (body: { key: string; title: string; metric: string; weeks: ExperimentWeeks }) => startExperiment({ account_id: accountId, ...body }),
    onSuccess: () => refreshExperiments(accountId),
  })
}

export const useSetExperimentPosts = (accountId: number) => {
  return useMutation({
    mutationFn: ({ id, postIds }: { id: number; postIds: number[] }) => setExperimentPosts(id, postIds),
    onSuccess: () => refreshExperiments(accountId),
  })
}

export const useStopExperiment = (accountId: number) => {
  return useMutation({ mutationFn: stopExperiment, onSuccess: () => refreshExperiments(accountId) })
}

export const useDeleteExperiment = (accountId: number) => {
  return useMutation({ mutationFn: deleteExperiment, onSuccess: () => refreshExperiments(accountId) })
}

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
    refetchInterval: (q) => (q.state.data?.running ? 10_000 : false),
  })
}

export const useFindTrends = (accountId: number) => {
  return useMutation({
    mutationFn: () => findTrends(accountId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['trends', accountId] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'claude'] })
    },
  })
}

export const useGetIdeas = (accountId: number | undefined) => {
  return useQuery({
    queryKey: ['ideas', accountId],
    queryFn: () => getIdeas(accountId!),
    enabled: !!accountId,
    refetchInterval: (q) => (q.state.data?.running ? 10_000 : false),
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
    mutationFn: ({ key, status }: { key: string; status: DecisionStatus | null }) => saveDecision({ account_id: accountId, key, status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['decisions', accountId] }),
  })
}

export const useGenerateIdeas = (accountId: number) => {
  return useMutation({
    mutationFn: (focus: string | null) => generateIdeas({ account_id: accountId, focus }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas', accountId] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'claude'] })
    },
  })
}

export const useCreateDraftFromIdea = (accountId: number) => {
  return useMutation({
    mutationFn: createDraftFromIdea,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['planned', accountId] }),
  })
}
