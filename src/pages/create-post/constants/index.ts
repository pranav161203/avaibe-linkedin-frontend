import { AlignLeft, BarChart3, FileText, Handshake, Hash, Image as ImageIcon, Layers, Megaphone, MessagesSquare, PlayCircle, Sparkles, Type } from 'lucide-react'
import type { PlannedFormat, PostGoal } from '@/lib/api'

export const MAX_CHARS = 3000

/** Image posts: LinkedIn takes 1 image, or 2 to 20 as a multi-image post */
export const MAX_IMAGES = 20
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif']
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024
/** LinkedIn refuses a targeted post whose audience is this many members or fewer */
export const TARGET_MIN_MEMBERS = 300

export const GOAL_ICON: Record<PostGoal, typeof Type> = {
  brand: Megaphone,
  sales: Handshake,
  engagement: MessagesSquare,
}

export const FORMAT_ICON: Record<PlannedFormat, typeof Type> = {
  text: Type,
  image: ImageIcon,
  carousel: Layers,
  video: PlayCircle,
  article: FileText,
  poll: BarChart3,
}

export const FIX_ICON = {
  hashtags: Hash,
  shorter: AlignLeft,
} as const

export const VISUAL_LABEL: Partial<Record<PlannedFormat, string>> = { image: 'Image', video: 'Video', carousel: 'Carousel slides' }

export const MODES = [
  { value: 'analyse', label: 'Analyse', icon: Sparkles },
  { value: 'chat', label: 'Chat with AI', icon: MessagesSquare },
] as const
