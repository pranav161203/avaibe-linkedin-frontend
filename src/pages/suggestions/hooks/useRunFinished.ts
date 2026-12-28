import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

/**
 * Ideas and trends are written in the background (a free model takes minutes) and the page polls while `running`.
 * When a run this page saw running stops, say how it ended: `done(n)` for a new result, otherwise the error.
 */
export function useRunFinished(state: { running: boolean; error: string | null; latest: { id: number } | null } | undefined, done: (id: number) => string) {
  const was = useRef<{ running: boolean; latest: number | null } | null>(null)
  useEffect(() => {
    if (!state) return
    const prev = was.current
    was.current = { running: state.running, latest: state.latest?.id ?? null }
    if (!prev?.running || state.running) return
    if (state.latest && state.latest.id !== prev.latest) toast.success(done(state.latest.id))
    else if (state.error) toast.error(state.error)
  }, [state, done])
}
