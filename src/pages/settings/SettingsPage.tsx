import { Navigate, useSearchParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/common'
import { useAuth } from '@/context/auth'
import { AudienceTab } from './components/AudienceTab'
import { ClaudeTab } from './components/ClaudeTab'
import { GeneralTab } from './components/GeneralTab'
import { MarketTab } from './components/MarketTab'
import { PerformanceTab } from './components/PerformanceTab'
import { TeamTab } from './components/TeamTab'
import { TABS } from './constants'
import { useGetSettings } from '@/pages/settings/queries'

export function SettingsPage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('tab') as (typeof TABS)[number]) ? params.get('tab')! : 'general'
  const { isOwner } = useAuth()
  const { data, isLoading } = useGetSettings()

  if (params.get('tab') === 'brand') return <Navigate to="/settings?tab=claude" replace />

  return (
    <div className="mx-auto max-w-page">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Company details, LinkedIn pages, team, market, audience definitions, performance rules and AI configuration."
      />
      {!isOwner && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border bg-muted/40 px-4 py-2.5 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" />
          You can view these settings. Only the company owner can change them.
        </div>
      )}
      <Tabs
        value={tab}
        onValueChange={(v) =>
          setParams(
            (p) => {
              p.set('tab', String(v))
              return p
            },
            { replace: true },
          )
        }
      >
        <TabsList className="max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto [&>*]:flex-none">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="market">Market</TabsTrigger>
          <TabsTrigger value="audience">Audience definitions</TabsTrigger>
          <TabsTrigger value="performance">Performance rules</TabsTrigger>
          <TabsTrigger value="claude">Claude</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="mt-4">
          <GeneralTab />
        </TabsContent>
        <TabsContent value="team" className="mt-4">
          <TeamTab />
        </TabsContent>
        {/* A disabled fieldset turns every field and button inside read-only for admins */}
        <fieldset disabled={!isOwner} className="min-w-0">
          <TabsContent value="market" className="mt-4">
            {isLoading || !data ? <Skeleton className="h-96" /> : <MarketTab key={JSON.stringify(data.current.market)} settings={data} />}
          </TabsContent>
          <TabsContent value="audience" className="mt-4">
            {isLoading || !data ? (
              <Skeleton className="h-96" />
            ) : (
              <AudienceTab key={JSON.stringify(data.current.segments)} current={data.current.segments} />
            )}
          </TabsContent>
          <TabsContent value="performance" className="mt-4">
            {isLoading || !data ? (
              <Skeleton className="h-96" />
            ) : (
              <PerformanceTab key={JSON.stringify(data.current.performance)} current={data.current.performance} defaults={data.defaults.performance} />
            )}
          </TabsContent>
          <TabsContent value="claude" className="mt-4">
            <ClaudeTab />
          </TabsContent>
        </fieldset>
      </Tabs>
    </div>
  )
}
