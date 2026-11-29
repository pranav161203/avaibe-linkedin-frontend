import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  CalendarDays,
  Check,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  Database,
  Inbox,
  Kanban,
  LayoutDashboard,
  Lightbulb,
  Plus,
  Send,
  Settings,
  Swords,
  BookOpen,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '@/context/auth'
import type { Role } from '@/lib/api'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAccount } from '@/context/account'
import { useSuggestionItems } from '@/hooks/suggestion-items'
import { needsAction } from '@/lib/publishing'
import { cn } from '@/lib/utils'
import { HelpDialog } from '@/components/layout/HelpDialog'
import { AddCompanyDialog } from '@/components/company/AddCompanyDialog'
import { AddPageDialog } from '@/components/company/AddPageDialog'
import { useGetPlannedPosts } from '@/pages/publishing/queries'

const COPY_LABEL = import.meta.env.VITE_COPY_LABEL as string | undefined

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; role: Role }

const OVERVIEW: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, role: 'admin' },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, role: 'admin' },
  { to: '/data', label: 'Data', icon: Database, role: 'admin' },
]
const CONTENT: NavItem[] = [
  { to: '/suggestions', label: 'Suggestions', icon: Lightbulb, role: 'admin' },
  { to: '/publishing', label: 'Publishing', icon: Send, role: 'admin' },
]
const BRAND: NavItem[] = [
  { to: '/brand/knowledge', label: 'Knowledge base', icon: BookOpen, role: 'admin' },
  { to: '/brand/competitors', label: 'Competitors', icon: Swords, role: 'admin' },
]
const LEADS: NavItem[] = [
  { to: '/leads/log', label: 'Leads log', icon: Inbox, role: 'admin' },
  { to: '/leads/pipeline', label: 'Pipeline', icon: Kanban, role: 'admin' },
  { to: '/leads/results', label: 'Results', icon: TrendingUp, role: 'admin' },
]

function useFoldingSection(prefix: string) {
  const { pathname } = useLocation()
  const inside = pathname.startsWith(prefix)
  const [manual, setManual] = useState<{ path: string; open: boolean } | null>(null)
  const open = manual && manual.path === pathname ? manual.open : inside
  return { open, toggle: () => setManual({ path: pathname, open: !open }) }
}

const KIND_LABEL: Record<string, string> = { company: 'Company page', founder: 'Founder profile', personal: 'Personal profile' }

export function AppSidebar() {
  const { pathname, search } = useLocation()
  const { account } = useAccount()
  const { counts } = useSuggestionItems(account?.id)
  const { data: planned = [] } = useGetPlannedPosts(account?.id)
  const publishingWaiting = planned.filter(needsAction).length
  const suggestionCount = counts.content + counts.brand + counts.leads + counts.sales
  const auth = useAuth()
  const [help, setHelp] = useState(false)
  const brand = useFoldingSection('/brand')
  const leads = useFoldingSection('/leads')
  const from = new URLSearchParams(search).get('from')
  const fromCalendar = from === 'calendar'
  const fromDashboard = from === 'dashboard'
  const isActive = (to: string) => {
    if (to === '/') return pathname === '/' || (pathname.startsWith('/create') && fromDashboard)
    if (to === '/data') return pathname.startsWith('/data') || pathname.startsWith('/import') || pathname.startsWith('/posts') || pathname.startsWith('/compare')
    if (to === '/suggestions') return pathname.startsWith('/suggestions')
    if (to === '/publishing') return pathname.startsWith('/publishing') || (pathname.startsWith('/create') && !fromCalendar && !fromDashboard)
    if (to === '/calendar') return pathname.startsWith('/calendar') || (pathname.startsWith('/create') && fromCalendar)
    return pathname.startsWith(to)
  }

  const renderItems = (items: NavItem[]) =>
    items
      .filter((item) => auth.can(item.role))
      .map((item) => (
        <SidebarMenuItem key={item.to}>
          <SidebarMenuButton
            isActive={isActive(item.to)}
            tooltip={item.label}
            render={<NavLink to={item.to} end />}
          >
            <item.icon />
            <span>{item.label}</span>
          </SidebarMenuButton>
          {item.to === '/suggestions' && suggestionCount > 0 && (
            <SidebarMenuBadge title="Suggestions needing attention">{suggestionCount}</SidebarMenuBadge>
          )}
          {item.to === '/publishing' && publishingWaiting > 0 && (
            <span
              aria-label={`${publishingWaiting} posts need action`}
              title={`${publishingWaiting} post${publishingWaiting === 1 ? '' : 's'} need${publishingWaiting === 1 ? 's' : ''} action`}
              className="pointer-events-none absolute top-2.5 right-2 size-2 rounded-full bg-bad ring-2 ring-sidebar group-data-[collapsible=icon]:top-1 group-data-[collapsible=icon]:right-1"
            />
          )}
        </SidebarMenuItem>
      ))

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <WorkspaceSwitcher />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(OVERVIEW)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Content</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {renderItems(CONTENT)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {(
          [
            ['Brand', brand, BRAND, 0],
            ['Leads & sales', leads, LEADS, 0],
          ] as const
        ).map(([label, sec, items, count]) => (
          <SidebarGroup key={label}>
            <SidebarGroupLabel
              render={<button type="button" onClick={sec.toggle} aria-expanded={sec.open} />}
              className="cursor-pointer hover:text-sidebar-foreground"
            >
              {label}
              {!sec.open && count > 0 && <span className="ml-1.5 tabular-nums">· {count}</span>}
              <ChevronRight className={cn('ml-auto transition-transform', sec.open && 'rotate-90')} />
            </SidebarGroupLabel>
            {sec.open && (
              <SidebarGroupContent>
                <SidebarMenu>{renderItems(items)}</SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        ))}

      </SidebarContent>

      <SidebarFooter>
        {COPY_LABEL && (
          <div
            className="px-2 text-[11px] text-muted-foreground group-data-[collapsible=icon]:hidden"
            title="Editable copy with a separate database. The original runs on port 5173."
          >
            {COPY_LABEL} · editable copy
          </div>
        )}
        <SidebarMenu>
          {auth.can('admin') && (
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname.startsWith('/settings')} tooltip="Settings" render={<NavLink to="/settings" />}>
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Help" onClick={() => setHelp(true)}>
              <CircleHelp />
              <span>Help</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <HelpDialog open={help} onClose={() => setHelp(false)} />
      </SidebarFooter>
    </Sidebar>
  )
}

function WorkspaceSwitcher() {
  const { accounts, account, setAccountId } = useAccount()
  const { hasCompany, isOwner, user } = useAuth()
  const [adding, setAdding] = useState(false)
  const [addingPage, setAddingPage] = useState(false)

  if (!hasCompany) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" tooltip="Add company" onClick={() => setAdding(true)}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-dashed text-muted-foreground">
              <Plus className="size-4" />
            </span>
            <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate text-sm font-semibold">Add company</span>
              <span className="truncate text-xs text-muted-foreground">Set up your workspace</span>
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <AddCompanyDialog open={adding} onClose={() => setAdding(false)} />
      </SidebarMenu>
    )
  }

  const companyName = user?.company?.name ?? ''
  const face = (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
        {(account?.name ?? companyName ?? 'a').slice(0, 1).toUpperCase()}
      </span>
      <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate text-sm font-semibold">{account?.name ?? companyName}</span>
        <span className="truncate text-xs text-muted-foreground">{account ? KIND_LABEL[account.kind] ?? account.kind : 'No LinkedIn page yet'}</span>
      </span>
    </>
  )

  // Always a dropdown: the company's LinkedIn pages to switch between, and (for the owner) adding another
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" tooltip="LinkedIn pages" />}>
            {face}
            <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{companyName ? `${companyName} · LinkedIn pages` : 'LinkedIn pages'}</DropdownMenuLabel>
              {accounts.length === 0 && <div className="px-2 py-1.5 text-xs text-muted-foreground">No pages yet</div>}
              {accounts.map((a) => (
                <DropdownMenuItem key={a.id} onClick={() => setAccountId(a.id)}>
                  <span className="flex size-6 items-center justify-center rounded border text-xs font-medium">{a.name.slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{a.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {KIND_LABEL[a.kind] ?? a.kind}
                      {a.is_test ? ' · test' : ''}
                    </span>
                  </span>
                  {a.id === account?.id && <Check className="size-4" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            {isOwner && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setAddingPage(true)}>
                  <span className="flex size-6 items-center justify-center rounded border border-dashed text-muted-foreground">
                    <Plus className="size-3.5" />
                  </span>
                  Add LinkedIn page
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <AddPageDialog open={addingPage} onClose={() => setAddingPage(false)} />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

