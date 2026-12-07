import { useAuth } from '@/context/auth'
import type { MarketProfile } from '@/lib/api'
import { NO_MARKET } from '@/lib/market'

/** The company's market profile (Settings → General), resolved by the server: time zone, currency, work days... */
export function useMarket(): MarketProfile {
  const { me } = useAuth()
  return me?.market ?? NO_MARKET
}
