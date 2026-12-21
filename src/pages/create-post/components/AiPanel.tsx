import { useRef, useState } from 'react'
import { Sparkles, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { prepareForAI } from '@/lib/attachment'
import { AnalyseMode } from './AnalyseMode'
import { ChatMode } from './ChatMode'
import { VisualChip } from './VisualChip'
import { MODES } from '../constants'
import type { Draft, Visual } from '../types'
import { useGetPostAssistStatus } from '@/pages/create-post/queries'
import { Segmented } from '@/components/Segmented'

export function AiPanel({
  accountId,
  visual,
  ask,
  draft,
  onUseText,
  onUsePoll,
}: {
  accountId: number
  visual: Visual
  ask?: string
  draft: Draft
  onUseText: (text: string) => void
  onUsePoll: (question: string, options: string[]) => void
}) {
  const [mode, setMode] = useState<(typeof MODES)[number]['value']>(ask ? 'chat' : 'analyse')
  const [include, setInclude] = useState(true)
  const prepared = useRef<{ key: string; file: File } | null>(null)
  const getAttachment = async (force = false): Promise<File | null> => {
    if (!visual || (!include && !force) || visual.kind === 'video') return null
    if (prepared.current?.key !== visual.key)
      prepared.current = {
        key: visual.key,
        file: await prepareForAI(await visual.load()),
      }
    return prepared.current.file
  }
  const status = useGetPostAssistStatus(accountId)
  return (
    <section className="rounded-[1.8rem] bg-card">
      <header className="flex flex-wrap items-start gap-3 px-6 pt-5">
        <Sparkles className="mt-0.5 size-7 shrink-0 text-primary" />
        <div className="min-w-56 flex-1">
          <h2 className="text-xl font-bold tracking-tight">AI suggestions</h2>
          <p className="text-sm text-muted-foreground">Review and improve the post with recommendations based on your data.</p>
        </div>
        <Segmented label="AI mode" options={MODES} value={mode} onChange={setMode} />
      </header>

      <div className="space-y-4 px-6 py-5">
        {status.data && !status.data.configured && (
          <div className="flex gap-3 rounded-xl border border-warn/50 bg-warn/10 px-4 py-3 text-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <span>
              The AI service is not set up, so AI suggestions are unavailable. All other features on this page remain available.
            </span>
          </div>
        )}
        {visual && mode === 'chat' && <VisualChip visual={visual} include={include} setInclude={setInclude} />}
        <div className={cn(mode !== 'analyse' && 'hidden')}>
          <AnalyseMode key={accountId} accountId={accountId} draft={draft} visual={visual} onUseText={onUseText} onUsePoll={onUsePoll} getAttachment={getAttachment} />
        </div>
        <div className={cn(mode !== 'chat' && 'hidden')}>
          <ChatMode key={accountId} accountId={accountId} draft={draft} onUseText={onUseText} getAttachment={() => getAttachment()} initialText={ask} />
        </div>
      </div>
    </section>
  )
}
