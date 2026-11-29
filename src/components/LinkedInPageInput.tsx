import { cn } from '@/lib/utils'
import { LINKEDIN_PAGE_LINK, linkedInPageName } from '@/lib/linkedin'

/** "linkedin.com/company/" followed by the page name. A pasted (or fully typed) link keeps only the name. */
export function LinkedInPageInput({ id, value, onChange, invalid }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean }) {
  return (
    <div
      className={cn(
        'flex h-11 min-w-0 items-center rounded-full border border-input bg-card pl-4 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
        invalid && 'border-destructive ring-3 ring-destructive/20',
      )}
    >
      <span className="shrink-0 text-sm text-muted-foreground select-none">linkedin.com/company/</span>
      <input
        id={id}
        autoComplete="off"
        spellCheck={false}
        placeholder="your-company"
        aria-invalid={invalid}
        className="h-full min-w-0 flex-1 rounded-r-full bg-transparent pr-4 text-sm outline-none placeholder:text-muted-foreground"
        value={value}
        onChange={(e) => onChange(LINKEDIN_PAGE_LINK.test(e.target.value) ? linkedInPageName(e.target.value) : e.target.value)}
      />
    </div>
  )
}
