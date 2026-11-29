import type { ReactNode } from 'react'

/** A labelled form field. The message under it: the error when there is one, else the hint. */
export function Field({
  label,
  htmlFor,
  aside,
  hint,
  error,
  className,
  children,
}: {
  label: string
  htmlFor?: string
  aside?: ReactNode
  hint?: ReactNode
  error?: string | null
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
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

/** The form-level error (e.g. "That email and password don't match") */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="mt-4 rounded-xl border border-bad/40 bg-bad/10 px-3.5 py-2.5 text-sm text-bad-fg">
      {children}
    </div>
  )
}
