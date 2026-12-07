import { useSearchParams } from 'react-router-dom'
import { Activity, Building2, Gauge, Lock, Palette, Sparkles, Users, type LucideIcon } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/common'
import { useAuth } from '@/context/auth'
import { useIsMobile } from '@/hooks/use-mobile'
import { BrandAudienceTab } from './components/BrandAudienceTab'
import { ClaudeTab } from './components/ClaudeTab'
import { GeneralTab } from './components/GeneralTab'
import { LinkedInTab } from './components/LinkedInTab'
import { PerformanceTab } from './components/PerformanceTab'
import { TeamTab } from './components/TeamTab'
import { TABS } from './constants'
import { useGetSettings } from '@/pages/settings/queries'

/** The tabs, in order: a column on the left on wider screens, a wrapped row on phones */
const NAV: { value: (typeof TABS)[number]; label: string; icon: LucideIcon }[] = [
  { value: 'general', label: 'General', icon: Building2 },
  { value: 'team', label: 'Team', icon: Users },
  { value: 'brand', label: 'Brand & audience', icon: Palette },
  { value: 'performance', label: 'Performance rules', icon: Gauge },
  { value: 'linkedin', label: 'LinkedIn', icon: Activity },
  { value: 'claude', label: 'Claude', icon: Sparkles },
]

/** Tabs that were merged into another, so old links still land in the right place */
const MOVED: Record<string, (typeof TABS)[number]> = { market: 'brand', audience: 'brand' }

export function SettingsPage() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('tab') ?? ''
  const tab = MOVED[asked] ?? (TABS.includes(asked as (typeof TABS)[number]) ? asked : 'general')
  const { isOwner } = useAuth()
  const { data, isLoading } = useGetSettings()
  const phone = useIsMobile()

  return (
    <div className="mx-auto max-w-page">
      <PageHeader eyebrow="Workspace" title="Settings" description="Your company, team, brand and audience, performance rules, LinkedIn and Claude." />
      {!isOwner && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border bg-muted/40 px-4 py-2.5 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" />
          You can view these settings. Only the company owner can change them.
        </div>
      )}
      <Tabs
        orientation={phone ? 'horizontal' : 'vertical'}
        className="gap-4 md:items-start md:gap-8"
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
        <TabsList
          variant={phone ? 'default' : 'line'}
          className="max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto group-data-vertical/tabs:sticky group-data-vertical/tabs:top-4 group-data-vertical/tabs:w-52 group-data-vertical/tabs:shrink-0 group-data-vertical/tabs:items-stretch group-data-vertical/tabs:p-0 [&>*]:flex-none"
        >
          {NAV.map(({ value, label, icon: Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="group-data-vertical/tabs:h-9 group-data-vertical/tabs:px-3 group-data-vertical/tabs:after:hidden group-data-vertical/tabs:data-active:bg-card! group-data-vertical/tabs:data-active:shadow-sm"
            >
              <Icon className="hidden md:block" /> {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="min-w-0 flex-1">
          <TabsContent value="general" className="md:mt-0">
            <GeneralTab />
          </TabsContent>
          <TabsContent value="team" className="md:mt-0">
            <TeamTab />
          </TabsContent>
          <TabsContent value="linkedin" className="md:mt-0">
            <LinkedInTab />
          </TabsContent>
          {/* A disabled fieldset turns every field and button inside read-only for admins */}
          <fieldset disabled={!isOwner} className="min-w-0">
            <TabsContent value="brand" className="md:mt-0">
              {isLoading || !data ? (
                <Skeleton className="h-96" />
              ) : (
                <BrandAudienceTab key={JSON.stringify([data.current.brand, data.current.market, data.current.segments])} settings={data} />
              )}
            </TabsContent>
            <TabsContent value="performance" className="md:mt-0">
              {isLoading || !data ? (
                <Skeleton className="h-96" />
              ) : (
                <PerformanceTab key={JSON.stringify(data.current.performance)} current={data.current.performance} defaults={data.defaults.performance} />
              )}
            </TabsContent>
            <TabsContent value="claude" className="md:mt-0">
              <ClaudeTab />
            </TabsContent>
          </fieldset>
        </div>
      </Tabs>
    </div>
  )
}
