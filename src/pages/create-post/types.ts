import type { PlannedDetails, PlannedFormat, ChatTurn, PostGoal } from '@/lib/api'

export type Draft = {
  format: PlannedFormat
  caption: string
  topic: string
  industry: string
  goal: PostGoal | null
  scheduledAt?: string | null
  details?: PlannedDetails
}

export type Visual = {
  key: string
  name: string
  kind: 'image' | 'pdf' | 'video'
  load: () => Promise<File>
} | null

/** One message of a chat session; id keeps each one stable in the list */
export type ChatEntry = { id: number; role: 'user'; content: string } | { id: number; role: 'assistant'; turn: ChatTurn }
