import { useMutation } from '@tanstack/react-query'
import { publishPlanned } from '@/lib/api'
import { invalidatePlanned } from '@/pages/publishing/queries'
import { useLinkedIn } from '@/pages/settings/queries'
import { queryClient } from '@/providers'

/** Whether the page is connected to LinkedIn with posting allowed (Post now) */
export function useCanPostNow(accountId: number | undefined) {
  const { data } = useLinkedIn(accountId ?? null)
  return !!data?.can_post
}

/** Post now: used by Publishing and by the post editor (Review & post) */
export const usePublishPlanned = (accountId: number) => {
  return useMutation({
    mutationFn: publishPlanned,
    onSettled: () => {
      invalidatePlanned(accountId)
      queryClient.invalidateQueries({ queryKey: ['linkedin-usage'] })
    },
  })
}
