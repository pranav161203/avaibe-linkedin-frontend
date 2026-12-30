import { useMutation, useQuery } from '@tanstack/react-query'
import {
  analysePost,
  createPlannedPost,
  getPostAssistStatus,
  getPostChatStatus,
  getTargetCountries,
  plannedPostAction,
  sendPostChat,
  updatePlannedPost,
  setPlannedImages,
  uploadPlannedMedia,
  type PlannedImageSlot,
  type PlannedPostInput,
  type PostAssistBody,
  type PostChatBody,
} from '@/lib/api'
import { queryClient } from '@/providers'
import { invalidatePlanned } from '@/pages/publishing/queries'
import type { ImageSlot } from '../types'

type WithAttachment<B> = { body: B; getAttachment: () => Promise<File | null> }

export const useGetPostAssistStatus = (accountId: number) => {
  return useQuery({
    queryKey: ['post-assist', accountId],
    queryFn: () => getPostAssistStatus(accountId),
    staleTime: 30_000,
  })
}

export const useGetPostChatStatus = (accountId: number) => {
  return useQuery({
    queryKey: ['post-chat', accountId],
    queryFn: () => getPostChatStatus(accountId),
    staleTime: 30_000,
  })
}

export const useGetTargetCountries = (accountId: number) => {
  return useQuery({
    queryKey: ['target-countries', accountId],
    queryFn: () => getTargetCountries(accountId),
    staleTime: 10 * 60_000,
  })
}

export const useAnalysePost = (accountId: number) => {
  return useMutation({
    mutationFn: async ({ body, getAttachment }: WithAttachment<PostAssistBody>) => analysePost({ body, attachment: await getAttachment() }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['post-assist', accountId] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'ai'] })
    },
  })
}

export const useSendPostChat = (accountId: number) => {
  return useMutation({
    mutationFn: async ({ body, getAttachment }: WithAttachment<PostChatBody>) => sendPostChat({ body, attachment: await getAttachment() }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['post-chat', accountId] })
      queryClient.invalidateQueries({ queryKey: ['settings', 'ai'] })
    },
  })
}

export interface SavePostArgs {
  id?: number
  body: PlannedPostInput
  /** Image posts: the new list of images, when it changed */
  images?: ImageSlot[]
  media?: File | null
  approve?: boolean
  /** With approve: the app posts it by itself at its planned time */
  auto?: boolean
}

export const useSavePlannedPost = (accountId: number) => {
  return useMutation({
    mutationFn: async ({ id, body, images, media, approve, auto }: SavePostArgs) => {
      let saved = id ? await updatePlannedPost({ id, body }) : await createPlannedPost(body)
      if (body.format === 'image' && images) {
        const files: File[] = []
        const layout: PlannedImageSlot[] = images.map((s) =>
          s.keep ? { keep: s.keep, alt: s.alt.trim() || null } : { new: files.push(s.file!) - 1, alt: s.alt.trim() || null },
        )
        saved = await setPlannedImages({ id: saved.id, layout, files })
      }
      if ((body.format === 'carousel' || body.format === 'video') && media) saved = await uploadPlannedMedia({ id: saved.id, file: media })
      if (approve) saved = await plannedPostAction({ id: saved.id, action: 'approve', auto })
      return saved
    },
    onSettled: () => invalidatePlanned(accountId),
  })
}
