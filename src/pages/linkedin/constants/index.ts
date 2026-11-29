import type { Account } from '@/lib/api'

export const KIND_LABELS: Record<Account['kind'], string> = {
  company: 'Company page',
  founder: 'Founder profile',
  personal: 'Personal profile',
}

export const PRODUCTS: { name: string; status: 'active' | 'pending'; gives: string }[] = [
  {
    name: 'Community Management API',
    status: 'pending',
    gives: 'Publish as the company page and read page analytics, post analytics and follower demographics. Requires approval using AVAIBE’s registered company details.',
  },
]
