import type { ReactNode } from 'react'
import { BarChart3, Lightbulb, Send } from 'lucide-react'
import { cn } from '@/lib/utils'

const POINTS = [
  { icon: BarChart3, title: 'See what drives reach', text: 'Every post measured against your own history, not industry averages.' },
  { icon: Lightbulb, title: 'Suggestions with evidence', text: 'Each recommendation shows the numbers behind it, so you can check it.' },
  { icon: Send, title: 'Plan, approve and publish', text: 'Drafts, approvals and scheduling for the whole team in one place.' },
]

const STEPS = ['Your details', 'Company']

/**
 * The layout every sign-in and sign-up screen shares: a brand panel on wide screens, the form on the right.
 * step: the sign-up progress (1 or 2) shown above the title.
 */
export function AuthShell({ title, subtitle, children, step }: { title: string; subtitle?: ReactNode; children: ReactNode; step?: 1 | 2 }) {
  return (
    <div className="grid min-h-svh grid-cols-[minmax(0,1fr)] bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex">
        <Brand light />
        <div className="max-w-md">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">LinkedIn intelligence for teams that want the right audience.</h2>
          <ul className="mt-10 space-y-6">
            {POINTS.map(({ icon: Icon, title: t, text }) => (
              <li key={t} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/10">
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{t}</span>
                  <span className="mt-0.5 block text-sm text-background/60">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-background/40">© {new Date().getFullYear()} avaibe</p>
      </aside>

      <main className="flex min-w-0 items-start justify-center px-5 py-10 sm:items-center sm:px-8">
        <div className="page-enter w-full max-w-[420px] min-w-0">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>
          {step && <Stepper step={step} />}
          <h1 className="text-[26px] leading-tight font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  )
}

function Brand({ light }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/brand/logo-mark.png" alt="" className="size-8" />
      <div>
        <div className="text-xl leading-none tracking-tight">avaibe</div>
        <div className={cn('mt-1 text-[10px] tracking-[0.12em] uppercase', light ? 'text-background/50' : 'text-muted-foreground')}>LinkedIn intelligence</div>
      </div>
    </div>
  )
}

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <ol className="mb-8 grid grid-cols-2 gap-3" aria-label={`Step ${step} of ${STEPS.length}`}>
      {STEPS.map((label, i) => {
        const n = i + 1
        const done = n < step
        const current = n === step
        return (
          <li key={label} aria-current={current ? 'step' : undefined}>
            <div className={cn('h-1 rounded-full', done || current ? 'bg-primary' : 'bg-border')} />
            <div className={cn('mt-2 text-xs', current ? 'font-medium text-foreground' : 'text-muted-foreground')}>
              <span className="tabular-nums">{n}.</span> {label}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="mt-4 rounded-xl border border-bad/40 bg-bad/10 px-3.5 py-2.5 text-sm text-bad-fg">
      {children}
    </div>
  )
}

export function OrDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

/** A labelled form field: label, the control, then the error (or a hint) underneath. */
export function Field({ label, htmlFor, aside, hint, error, children }: { label: string; htmlFor?: string; aside?: ReactNode; hint?: ReactNode; error?: string | null; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-bad-fg">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}
