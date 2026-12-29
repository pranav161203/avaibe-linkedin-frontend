import { useNavigate } from 'react-router-dom'
import type { Idea, PostGoal } from '@/lib/api'

/** Leads isn't a post goal: lead and sales ideas count as Sales */
const IDEA_GOAL: Partial<Record<Idea['type'], PostGoal>> = { leads: 'sales', sales: 'sales', brand: 'brand' }

/** Opens Create post with the idea's draft filled in; nothing is saved until the team saves or posts it there */
export function useOpenIdea() {
  const navigate = useNavigate()
  // key: the idea's suggestion key; saving the post moves the idea to Tracking
  return (idea: Idea, key: string) =>
    navigate(`/create?${new URLSearchParams({ from: 'suggestions', topic: idea.title.slice(0, 200) })}`, {
      state: { caption: idea.draft_caption, goal: IDEA_GOAL[idea.type] ?? 'engagement', suggestion_key: key },
    })
}
