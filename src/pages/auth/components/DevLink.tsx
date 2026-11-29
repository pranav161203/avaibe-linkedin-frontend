import { Link } from 'react-router-dom'
import { FlaskConical } from 'lucide-react'

/** Local development only: with no mail server set up, the server returns the link it would have emailed.
 * Opened as a path on this site, so it works whichever port the app runs on. */
export function DevLink({ href, label }: { href?: string; label: string }) {
  if (!href) return null
  const url = new URL(href, window.location.origin)
  return (
    <div className="mt-4 rounded-lg border border-dashed px-4 py-3 text-sm">
      <div className="flex items-center gap-2 font-medium">
        <FlaskConical className="size-4 text-muted-foreground" /> Development mode
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Email is not set up on this server, so the link is shown here instead of being sent.</p>
      <Link to={url.pathname + url.search} className="mt-2 inline-block text-sm font-medium underline underline-offset-2">
        {label}
      </Link>
    </div>
  )
}
