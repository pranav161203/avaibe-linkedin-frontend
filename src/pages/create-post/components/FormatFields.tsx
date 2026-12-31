import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SimpleSelect } from '@/components/common'
import { Segmented } from '@/components/Segmented'
import { type PlannedDetails, type PlannedFormat, type PlannedPost } from '@/lib/api'
import { MediaPicker } from './MediaPicker'
import { ImagesField } from './ImagesField'
import type { ImageSlot } from '../types'
import { DURATION_LABELS } from '@/lib/publishing'

export function FormatFields(props: {
  format: PlannedFormat
  details: PlannedDetails
  setDetail: <K extends keyof PlannedDetails>(k: K, v: PlannedDetails[K]) => void
  media: File | null
  setMedia: (f: File | null) => void
  initial?: PlannedPost
  images: ImageSlot[]
  setImages: (f: (s: ImageSlot[]) => ImageSlot[]) => void
  carouselImages: boolean
  setCarouselImages: (v: boolean) => void
}) {
  const { format, details, setDetail, media, setMedia, initial, images, setImages, carouselImages, setCarouselImages } = props
  if (format === 'image') return <ImagesField postId={initial?.id} images={images} setImages={setImages} />
  if (format === 'carousel') {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="font-semibold">Carousel</Label>
          <Segmented
            label="Carousel made from"
            value={carouselImages ? 'images' : 'pdf'}
            onChange={(v) => setCarouselImages(v === 'images')}
            options={[
              { value: 'pdf', label: 'PDF slides' },
              { value: 'images', label: 'Images' },
            ]}
          />
        </div>
        {carouselImages ? (
          <>
            <ImagesField postId={initial?.id} images={images} setImages={setImages} showLabel={false} />
            <p className="text-xs text-muted-foreground">LinkedIn shows several images as a grid. For slides people swipe through, use a PDF.</p>
          </>
        ) : (
          <>
        <Input
          value={details.document_title ?? ''}
          onChange={(e) => setDetail('document_title', e.target.value)}
          maxLength={100}
          className="h-10 rounded-xl"
          placeholder="Document title shown on LinkedIn, e.g. 5 signs you have outgrown spreadsheets"
        />
        <MediaPicker
          accept="application/pdf"
          label="the PDF (up to 100 MB)"
          file={media}
          onFile={setMedia}
          current={initial?.has_media ? initial : undefined}
        />
        <p className="text-xs text-muted-foreground">Carousels are uploaded as PDF documents, one slide per page.</p>
          </>
        )}
      </div>
    )
  }
  if (format === 'video') {
    return (
      <div className="space-y-2">
        <Label className="block font-semibold">Video</Label>
        <MediaPicker
          accept="video/mp4,video/quicktime"
          label="the video (MP4 or MOV, up to 200 MB)"
          file={media}
          onFile={setMedia}
          current={initial?.has_media ? initial : undefined}
        />
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox checked={!!details.subtitles} onChange={(e) => setDetail('subtitles', e.target.checked)} />
          Subtitles added (many people watch with the sound off)
        </label>
      </div>
    )
  }
  if (format === 'article') {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-2 block font-semibold">Article / newsletter title</Label>
          <Input
            value={details.title ?? ''}
            onChange={(e) => setDetail('title', e.target.value)}
            maxLength={150}
            className="h-10 rounded-xl"
            placeholder="e.g. Gulf business-tech brief: November"
          />
        </div>
        <div>
          <Label className="mb-2 block font-semibold">Link (if already published)</Label>
          <Input value={details.link ?? ''} onChange={(e) => setDetail('link', e.target.value)} className="h-10 rounded-xl" placeholder="https://…" />
        </div>
      </div>
    )
  }
  if (format === 'poll') {
    return (
      <div className="space-y-2">
        <Label className="block font-semibold">
          Poll question <span className="text-bad-fg">*</span>
        </Label>
        <Input
          value={details.question ?? ''}
          onChange={(e) => setDetail('question', e.target.value)}
          maxLength={140}
          className="h-10 rounded-xl"
          placeholder="e.g. What slows down your ERP project most?"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Input
              key={i}
              value={details.options?.[i] ?? ''}
              maxLength={30}
              className="h-10 rounded-xl"
              placeholder={`Option ${i + 1}${i < 2 ? ' *' : ' (optional)'}`}
              onChange={(e) => {
                const next = [...(details.options ?? [])]
                while (next.length <= i) next.push('')
                next[i] = e.target.value
                setDetail('options', next)
              }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Runs for</span>
          <SimpleSelect
            value={details.duration ?? '1w'}
            onChange={(v) => setDetail('duration', v as PlannedDetails['duration'])}
            options={Object.entries(DURATION_LABELS).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </div>
        <p className="text-xs text-muted-foreground">LinkedIn polls: question up to 140 characters, 2 to 4 options of up to 30 characters.</p>
      </div>
    )
  }
  return null
}
