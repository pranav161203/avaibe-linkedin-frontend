import { useState } from 'react'
import { DateTimePicker } from '@/components/DatePicker'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { CalendarClock, ChevronRight, Eye, PenSquare, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { BackButton, PostRef, IconTile } from '@/components/common'
import { PostingTimeHint } from './PostingTimeHint'
import { isoToZonedInput, useTz, zoneCity, zonedInputToIso } from '@/context/timezone'
import { PLANNED_FORMATS, type PlannedDetails, type PlannedFormat, type PlannedPost, type PlannedPostInput, type PostGoal, POST_GOALS, type TargetField } from '@/lib/api'
import { PLANNED_FORMAT_LABELS, POST_NOW_FORMATS } from '@/lib/publishing'
import { PostNowDialog } from '@/components/PostNowDialog'
import { useCanPostNow, usePublishPlanned } from '@/hooks/linkedin'
import { cn } from '@/lib/utils'
import { AiPanel } from './AiPanel'
import { AudienceField, type Targets } from './AudienceField'
import { FormatFields } from './FormatFields'
import { PreviewDialog } from './PreviewDialog'
import { MAX_CHARS, GOAL_ICON, FORMAT_ICON } from '../constants'
import { visualFor } from '../utils'
import type { ImageSlot } from '../types'
import { useSavePlannedPost } from '@/pages/create-post/queries'
import { market, topicNames } from '@/lib/market'

export function Editor({ accountId, accountName, initial }: { accountId: number; accountName: string; initial?: PlannedPost }) {
  const tz = useTz()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // A post started elsewhere (an AI idea on Suggestions) can arrive with its text and goal; nothing is saved until Save
  const start = (useLocation().state ?? {}) as { caption?: string; goal?: PostGoal; suggestion_key?: string }
  const [zone] = useState(tz.zone)
  const formatParam = params.get('format') as PlannedFormat | null
  // Where the editor was opened from: the back link and "save" return there
  const from = params.get('from')
  const origin =
    from === 'calendar'
      ? { to: '/calendar', label: 'Calendar' }
      : from === 'dashboard'
        ? { to: '/', label: 'Dashboard' }
        : from === 'suggestions'
          ? { to: '/suggestions', label: 'Suggestions' }
          : from === 'news'
            ? { to: '/news', label: 'News' }
            : { to: '/publishing', label: 'Publishing' }
  const [format, setFormat] = useState<PlannedFormat>(initial?.format ?? (formatParam && PLANNED_FORMATS.includes(formatParam) ? formatParam : 'text'))
  // A link post started from an article (News) arrives with the article's address
  const linkParam = params.get('link')
  const [details, setDetails] = useState<PlannedDetails>(initial?.details ?? (linkParam && /^https?:\/\//.test(linkParam) ? { link: linkParam } : {}))
  const setDetail = <K extends keyof PlannedDetails>(k: K, v: PlannedDetails[K]) => setDetails((d) => ({ ...d, [k]: v }))
  const [media, setMedia] = useState<File | null>(null)
  // Carousel → Images: saved and posted as a multi-image post (LinkedIn has no image carousel for company posts)
  const [carouselImages, setCarouselImages] = useState(false)
  const saveFormat: PlannedFormat = format === 'carousel' && carouselImages ? 'image' : format

  const [caption, setCaption] = useState(initial?.caption ?? start.caption ?? '')
  const newAt = params.get('new_at')
  const startAt = initial?.scheduled_at ?? (newAt && !Number.isNaN(Date.parse(newAt)) ? newAt : null)
  const [scheduled, setScheduled] = useState(startAt ? isoToZonedInput(startAt, zone) : '')
  const [goal, setGoal] = useState<PostGoal | null>(initial?.goal ?? start.goal ?? null)
  const [goalMissing, setGoalMissing] = useState(false)
  const [topic, setTopic] = useState(initial?.topic ?? params.get('topic')?.slice(0, 200) ?? '')
  const [industry, setIndustry] = useState(initial?.industry ?? '')
  const savedImages = (initial?.images ?? []).map((i): ImageSlot => ({ key: i.id, keep: i.id, alt: i.alt ?? '' }))
  const [images, setImages] = useState<ImageSlot[]>(savedImages)
  const [targets, setTargets] = useState<Targets>(() => {
    const codes = (f: TargetField) => (initial?.[f] ?? []).map((t) => t.code)
    return { target_geos: codes('target_geos'), target_industries: codes('target_industries'), target_seniorities: codes('target_seniorities') }
  })
  const imagesChanged = JSON.stringify(images.map((s) => [s.key, s.alt.trim()])) !== JSON.stringify(savedImages.map((s) => [s.key, s.alt.trim()]))
  const [saving, setSaving] = useState<'draft' | 'schedule' | 'post' | null>(null)
  const [confirmPost, setConfirmPost] = useState(false)
  const publish = usePublishPlanned(accountId)
  const postNow = useCanPostNow(accountId) && POST_NOW_FORMATS.includes(saveFormat)
  // Scheduled posting: on by default when the app can post it and the time is ahead
  const [autoOn, setAutoOn] = useState(true)
  const ahead = !!scheduled && new Date(zonedInputToIso(scheduled, zone)).getTime() > Date.now()
  const auto = postNow && ahead && autoOn
  const savePost = useSavePlannedPost(accountId)
  const [preview, setPreview] = useState(false)
  const over = caption.length > MAX_CHARS

  const save = async (mode: 'draft' | 'schedule' | 'post') => {
    if (!goal) {
      setGoalMissing(true)
      document.getElementById('goal')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return toast.error('Select a goal for the post')
    }
    if (!caption.trim()) return toast.error('Add post text first')
    if (over) return toast.error(`LinkedIn allows ${MAX_CHARS.toLocaleString()} characters`)
    const options = (details.options ?? []).map((o) => o.trim()).filter(Boolean)
    if (format === 'poll' && (!details.question?.trim() || options.length < 2)) return toast.error('A poll needs a question and at least 2 options')
    if (mode === 'schedule' && !scheduled) return toast.error('Select a date and time')
    if (mode === 'post' && saveFormat === 'image' && images.length === 0) return toast.error('Add an image first')
    if (mode === 'post' && format === 'article' && !details.link?.trim()) return toast.error('Add the link first')
    const body: PlannedPostInput = {
      account_id: accountId,
      format: saveFormat,
      details: format === 'poll' ? { ...details, options } : details,
      caption,
      ...targets,
      scheduled_at: scheduled ? zonedInputToIso(scheduled, zone) : null,
      goal,
      topic: topic.trim() || null,
      industry: industry.trim() || null,
      keywords: [],
      ...(!initial && start.suggestion_key ? { suggestion_key: start.suggestion_key } : {}),
    }
    setSaving(mode)
    try {
      const saved = await savePost.mutateAsync({
        id: initial?.id,
        body,
        images: imagesChanged ? images : undefined,
        media,
        approve: mode === 'schedule',
        auto: mode === 'schedule' && auto,
      })
      if (mode === 'post') {
        try {
          await publish.mutateAsync(saved.id)
        } catch (e) {
          // Saved but not posted: it waits in Publishing, so a second try doesn't make another draft
          toast.error(`${(e as Error).message} The post is saved in Publishing.`, { duration: 10000 })
          return navigate('/publishing')
        }
        toast.success(`Posted on ${accountName}. Its numbers appear in Data after the next sync.`, { duration: 8000 })
      } else if (mode === 'schedule')
        toast.success(auto ? 'Scheduled. The app posts it on LinkedIn at the planned time.' : 'Approved. A reminder appears at the planned time to post it on LinkedIn.')
      else toast.success(initial?.status === 'approved' ? 'Saved as a draft. It needs approval again.' : 'Draft saved')
      navigate(origin.to)
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSaving(null)
      setConfirmPost(false)
    }
  }

  return (
    <div className="mx-auto max-w-page">
      <nav className="mb-1 flex items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
        {(initial || origin.to !== '/publishing') && <BackButton fallback={origin.to} />}
        <Link to={origin.to} className="hover:text-foreground">
          {origin.label}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{initial ? 'Edit post' : 'Create post'}</span>
        {initial?.ref && <PostRef id={initial.ref} className="ml-1" />}
      </nav>
      <h1 className="text-[32px] leading-tight font-semibold tracking-tight">{initial ? 'Edit post' : 'Create post'}</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Draft, review and plan a LinkedIn post for {accountName}.
      </p>
      {initial?.status === 'approved' && (
        <p className="-mt-3 mb-5 rounded-xl bg-warn/10 px-3 py-2 text-xs ring-1 ring-warn/40">
          This post is approved. Saving changes makes it a draft again, to be approved again.
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <section className="flex flex-col overflow-hidden rounded-[1.8rem] bg-card">
          <header className="flex items-center gap-3 border-b px-6 py-4">
            <IconTile icon={PenSquare} />
            <h2 className="text-lg font-semibold">{initial ? 'Edit post' : 'New post'}</h2>
            <Button variant="outline" className="ml-auto" onClick={() => setPreview(true)} disabled={!caption.trim()}>
              <Eye /> Preview
            </Button>
          </header>

          <div className="space-y-5 px-6 py-5">
            {/* Goal and Format side by side, as dropdowns */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div id="goal" className="flex scroll-mt-24 items-center gap-3">
                <Label className="shrink-0 font-semibold">
                  Goal <span className="text-bad-fg">*</span>
                </Label>
                <Select
                  value={goal}
                  onValueChange={(v) => {
                    if (!v) return
                    setGoal(v as PostGoal)
                    setGoalMissing(false)
                  }}
                >
                  <SelectTrigger aria-label="Goal of the post" className={cn('h-10 min-w-0 flex-1 rounded-xl', goalMissing && !goal && 'ring-2 ring-bad/50')}>
                    {goal ? (
                      <span className="flex items-center gap-2">
                        <GoalIconFor goal={goal} />
                        {POST_GOALS.find((g) => g.value === goal)!.label}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Choose a goal</span>
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    {POST_GOALS.map((g) => (
                      <SelectItem key={g.value} value={g.value}>
                        <span className="flex items-center gap-2">
                          <GoalIconFor goal={g.value} />
                          {g.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3">
                <Label className="shrink-0 font-semibold">Format</Label>
                <Select value={format} onValueChange={(v) => v && setFormat(v as PlannedFormat)}>
                  <SelectTrigger aria-label="Format" className="h-10 min-w-0 flex-1 rounded-xl">
                    <span className="flex items-center gap-2">
                      <FormatIconFor format={format} />
                      {PLANNED_FORMAT_LABELS[format]}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {PLANNED_FORMATS.map((f) => (
                      <SelectItem key={f} value={f}>
                        <span className="flex items-center gap-2">
                          <FormatIconFor format={f} />
                          {PLANNED_FORMAT_LABELS[f]}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="mb-2 block font-semibold">
                {format === 'article' ? 'Intro post text' : 'Post text'} <span className="text-bad-fg">*</span>
              </Label>
              <Textarea
                rows={9}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={'Start with a strong opening line.\n\n…\n\n#YourTopic'}
                className="min-h-48 rounded-xl text-[15px] leading-relaxed"
              />
              <div className={cn('mt-1.5 flex justify-between text-xs', over ? 'text-bad-fg' : 'text-muted-foreground')}>
                <span>Hashtags in the #tag format are linked on LinkedIn.</span>
                <span className="tabular-nums">
                  {caption.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
                </span>
              </div>
            </div>

            <FormatFields
              format={format}
              details={details}
              setDetail={setDetail}
              media={media}
              setMedia={setMedia}
              initial={initial}
              images={images}
              setImages={setImages}
              carouselImages={carouselImages}
              setCarouselImages={setCarouselImages}
            />

            <AudienceField accountId={accountId} value={targets} onChange={setTargets} initial={initial} />

            <div>
              <Label className="mb-2 block font-semibold">Post on ({zoneCity(zone)})</Label>
              <DateTimePicker
                value={scheduled}
                onChange={setScheduled}
                zoneLabel={zoneCity(zone)}
                placeholder="Not planned yet"
                minDate={initial ? undefined : new Date()}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {scheduled && zone !== tz.company
                  ? `= ${isoToZonedInput(zonedInputToIso(scheduled, zone), tz.company).replace('T', ' ')} ${zoneCity(tz.company)}`
                  : 'Leave empty to save as an unplanned draft.'}
              </p>
              {postNow && ahead && (
                <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm">
                  <Checkbox checked={autoOn} onChange={(e) => setAutoOn(e.target.checked)} />
                  Post automatically at this time when approved
                </label>
              )}
            </div>

            <PostingTimeHint accountId={accountId} scheduled={scheduled} zone={zone} onPick={setScheduled} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-2 block font-semibold">Topic</Label>
                <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={`e.g. ${topicNames()[0] ?? 'Product launch'}`} className="h-10 rounded-xl" />
              </div>
              <div>
                <Label className="mb-2 block font-semibold">Industry</Label>
                <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder={`e.g. ${market().target_industry_labels[0] ?? 'Retail'}`} className="h-10 rounded-xl" />
              </div>
            </div>
          </div>

          <footer className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t bg-muted/30 px-6 py-4">
            <Button variant="outline" size="lg" onClick={() => save('draft')} disabled={!!saving}>
              {saving === 'draft' ? 'Saving…' : 'Save as draft'}
            </Button>
            <Button size="lg" variant={postNow ? 'outline' : 'default'} onClick={() => save('schedule')} disabled={!!saving}>
              <CalendarClock /> {saving === 'schedule' ? 'Saving…' : auto ? 'Schedule' : 'Approve'}
            </Button>
            {postNow && (
              <Button size="lg" onClick={() => setConfirmPost(true)} disabled={!!saving}>
                <Send /> Post now
              </Button>
            )}
          </footer>
        </section>

        <AiPanel
          accountId={accountId}
          visual={visualFor(saveFormat, { images, media, initial })}
          ask={params.get('ask') ?? undefined}
          draft={{ format: saveFormat, caption, topic, industry, goal, scheduledAt: scheduled ? zonedInputToIso(scheduled, zone) : null, details }}
          onUsePoll={(question, options) => {
            const before = details
            setDetails((d) => ({ ...d, question, options }))
            toast.success('Poll replaced', { action: { label: 'Undo', onClick: () => setDetails(before) } })
          }}
          onUseText={(text) => {
            const before = caption
            setCaption(text)
            toast.success('Post text replaced', {
              action: { label: 'Undo', onClick: () => setCaption(before) },
            })
          }}
        />
      </div>

      <PostNowDialog open={confirmPost} pageName={accountName} busy={saving === 'post'} onClose={() => setConfirmPost(false)} onConfirm={() => save('post')} />
      <PreviewDialog
        open={preview}
        onClose={() => setPreview(false)}
        accountName={accountName}
        caption={caption}
        format={saveFormat}
        details={details}
        images={images}
        postId={initial?.id}
      />
    </div>
  )
}

function GoalIconFor({ goal }: { goal: PostGoal }) {
  const Icon = GOAL_ICON[goal]
  return <Icon className="size-4 shrink-0 text-muted-foreground" />
}

function FormatIconFor({ format }: { format: PlannedFormat }) {
  const Icon = FORMAT_ICON[format]
  return <Icon className="size-4 shrink-0 text-muted-foreground" />
}
