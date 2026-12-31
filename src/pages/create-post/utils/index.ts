import { toast } from 'sonner'
import { getPlannedImageUrl, getPlannedMediaUrl, type PlannedFormat, type PlannedPost, type ChatTurn } from '@/lib/api'
import { fetchAsFile } from '@/lib/attachment'
import type { ImageSlot, Visual } from '../types'

export function visualFor(
  format: PlannedFormat,
  {
    images,
    media,
    initial,
  }: {
    images: ImageSlot[]
    media: File | null
    initial?: PlannedPost
  },
): Visual {
  // Image posts: the AI looks at the first image, the one people see first
  const first = images[0]
  if (format === 'image' && first) {
    const file = first.file
    if (file)
      return {
        key: `new:${first.key}`,
        name: file.name,
        kind: 'image',
        load: async () => file,
      }
    if (first.keep && initial) {
      const url = getPlannedImageUrl(initial.id, first.keep)
      return {
        key: `saved-image:${first.keep}`,
        name: 'the saved image',
        kind: 'image',
        load: () => fetchAsFile(url, 'image.jpg'),
      }
    }
  }
  if (format === 'carousel' || format === 'video') {
    const kind = format === 'carousel' ? 'pdf' : 'video'
    if (media)
      return {
        key: `new:${media.name}:${media.size}`,
        name: media.name,
        kind,
        load: async () => media,
      }
    if (initial?.has_media && initial.format === format) {
      const name = initial.media_name ?? (kind === 'pdf' ? 'carousel.pdf' : 'video')
      return {
        key: `saved-media:${initial.id}`,
        name,
        kind,
        load: () => fetchAsFile(getPlannedMediaUrl(initial.id), name),
      }
    }
  }
  return null
}

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success('Copied')
  } catch {
    toast.error('Copy failed. Select the text manually.')
  }
}

export function assistantText(t: ChatTurn): string {
  const parts = [t.message]
  const q = t.questions[0] // the chat shows one question at a time
  if (q) parts.push(`${q.question} (options: ${q.options.join(' / ')})`)
  if (t.draft_text) parts.push(`Proposed post:\n${t.draft_text}`)
  return parts.join('\n\n')
}
