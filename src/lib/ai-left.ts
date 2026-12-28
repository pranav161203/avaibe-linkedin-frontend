/**
 * What's left today for one AI feature. Two limits apply and the smaller one counts: the page's own daily limit for
 * the feature, and the AI service's allowance for the whole app (serviceLeft, null when the service has none).
 */
export function aiLeft(pageLimit: number, pageUsed: number, serviceLeft: number | null | undefined) {
  const page = Math.max(0, pageLimit - pageUsed)
  const shared = serviceLeft != null && serviceLeft < page
  return { left: shared ? serviceLeft : page, shared }
}

/** When the AI service's daily count starts again (midnight UTC), as a local time like "4:00 AM" */
function serviceReset() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

/** "12 analyses left today", noting when the limit is the AI service's, shared by the whole app */
export function leftText({ left, shared }: { left: number; shared: boolean }, one: string, many: string) {
  if (left === 0) return shared ? `The AI service’s daily limit is used up for the whole app. It starts again at ${serviceReset()}.` : `No ${many} left today.`
  return `${left} ${left === 1 ? one : many} left today${shared ? ' (shared by the whole app)' : ''}`
}
