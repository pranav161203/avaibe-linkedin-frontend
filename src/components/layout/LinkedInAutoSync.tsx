import { useEffect, useRef } from 'react'
import { useAccount } from '@/context/account'
import { useLinkedIn, useSyncLinkedIn } from '@/pages/settings/queries'

/** When the app opens on a page connected to LinkedIn, sync it if the last sync is a few hours old (the server
 * decides). The hosting has no scheduler, so syncing follows use. Renders nothing. */
export function LinkedInAutoSync() {
  const accountId = useAccount().account?.id ?? null
  const { data } = useLinkedIn(accountId)
  const sync = useSyncLinkedIn()
  const asked = useRef(new Set<number>())
  const ready = accountId != null && !!data?.connected && !data.choices?.length

  useEffect(() => {
    if (!ready || asked.current.has(accountId)) return
    asked.current.add(accountId)
    sync.mutate({ accountId, onlyIfDue: true })
  }, [ready, accountId, sync])
  return null
}
