import type { DecisionStatus, ExperimentStatus, ExperimentWeeks, Idea, SimilarResult, Suggestion } from '@/lib/api'

/** How a test stands: label and colour */
export const TEST_STATUS: Record<ExperimentStatus, { label: string; cls: string }> = {
  running: { label: 'Running', cls: 'border-info/40 bg-info/10 text-info-fg' },
  worked: { label: 'Worked', cls: 'border-good/40 bg-good/10 text-good-fg' },
  no_difference: { label: 'No clear difference', cls: 'border-border bg-muted text-muted-foreground' },
  worse: { label: 'Did worse', cls: 'border-bad/40 bg-bad/10 text-bad-fg' },
  not_enough_data: { label: 'Not enough data', cls: 'border-warn/40 bg-warn/10 text-warn-fg' },
  stopped: { label: 'Stopped', cls: 'border-border bg-muted text-muted-foreground' },
}

export const TEST_WEEKS: { value: `${ExperimentWeeks}`; label: string }[] = [
  { value: '2', label: '2 weeks' },
  { value: '4', label: '4 weeks' },
  { value: '6', label: '6 weeks' },
  { value: '8', label: '8 weeks' },
]

export const TOP = 3

export const VISIBLE = 5

export const PRIORITY: Record<Suggestion['priority'], { label: string; cls: string }> = {
  high: { label: 'High priority', cls: 'border-bad/40 bg-bad/10 text-bad-fg' },
  medium: { label: 'Medium priority', cls: 'border-info/40 bg-info/10 text-info-fg' },
  low: { label: 'Low priority', cls: 'border-border bg-muted text-muted-foreground' },
}

export const IDEA_TYPE: Record<Idea['type'], string> = {
  post: 'Post',
  campaign: 'Campaign / series',
  outreach: 'Outreach',
  brand: 'Brand',
  seo_aeo: 'SEO / AEO',
  leads: 'Leads',
  sales: 'Sales',
}

export const STATUS_LABEL: Record<DecisionStatus, string> = {
  later: 'Later',
  dismissed: 'Dismissed',
  done: 'Done',
}

export const VERDICT: Record<NonNullable<SimilarResult['verdict']>, { text: string; cls: string }> = {
  above: { text: 'above your typical post', cls: 'text-good-fg' },
  similar: { text: 'about your typical post', cls: 'text-muted-foreground' },
  below: { text: 'below your typical post', cls: 'text-bad-fg' },
}
