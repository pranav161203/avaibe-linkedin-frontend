export const FORMATS = ['image', 'carousel', 'video', 'poll', 'newsletter', 'text', 'untagged'] as const
export type PostFormat = (typeof FORMATS)[number]

export const CHECKPOINTS = ['1h', '6h', '24h', '48h', '7d'] as const
export type Checkpoint = (typeof CHECKPOINTS)[number]
export type CheckpointQ = Checkpoint | 'latest'

export const METRIC_FIELDS = [
  'impressions',
  'members_reached',
  'clicks',
  'reactions',
  'comments',
  'reposts',
  'video_views',
  'poll_votes',
  'newsletter_views',
  'newsletter_subscribers',
  'followers_gained',
] as const
export type MetricField = (typeof METRIC_FIELDS)[number]

/** Two roles per company: one super admin (shown as "Owner") and admins (everyone else) */
export type Role = 'admin' | 'superadmin'
export const ROLES: Role[] = ['admin', 'superadmin']

export interface Me {
  /** Which sign-in options the server offers */
  /** password_reset: "Forgot password?" works (a mail server is set, or local development).
   * signup: "Create an account" is offered on the sign-in page. */
  methods?: { password: boolean; microsoft: boolean; password_reset?: boolean; signup?: boolean }
  user: {
    id: number
    email: string
    name: string | null
    first_name?: string
    last_name?: string
    date_of_birth?: string | null
    gender?: Gender | ''
    gender_custom?: string
    phone?: string
    /** null until the person adds a company or accepts an invitation */
    role: Role | null
    has_password?: boolean
    company: { id: number; name: string } | null
  } | null
  /** Without a company: invitations waiting for this email, to accept in the app */
  invitations?: { id: number; company: string; invited_by: string | null }[]
  default_account_id?: number | null
  /** The company's market profile (time zone, currency, work days...); null without a company */
  market?: MarketProfile | null
}

export interface TeamMember {
  id: number
  email: string
  name: string | null
  role: Role
  active: boolean
  last_login_at: string | null
  has_password?: boolean
  created_at?: string | null
  /** Email of whoever invited them */
  created_by?: string | null
}

/** A pending invitation. token/link only come back right after creating or renewing it. */
export interface Invitation {
  id: number
  email: string
  invited_by: string | null
  created_at: string | null
  expires_at: string | null
  /** When the current link was last emailed; null = shared by hand */
  emailed_at?: string | null
  token?: string
  link?: string
  /** Right after inviting or renewing: whether the email went out */
  email_sent?: boolean
}

export interface InviteInput {
  email: string
}

export interface TeamData {
  company_id: number
  /** The company's one super admin */
  super_admin_id: number | null
  /** Everyone else in the company */
  admin_ids: number[]
  members: TeamMember[]
  /** Pending invitations (only the super admin gets them) */
  invitations: Invitation[]
  company: { id: number; name: string }
  default_account_id: number | null
  /** Invitations are emailed (a mail server is configured); otherwise links are shared by hand */
  email_enabled?: boolean
}

export interface Company {
  id: number
  name: string
  slug: string
  website: string | null
  country: string
  industry: string | null
  super_admin_id: number | null
  default_account_id: number | null
  created_at: string
  created_by: string | null
  updated_at: string
  updated_by: string | null
}

export interface CompanyInput {
  name: string
  /** Its LinkedIn company page (required): becomes the company's first tracked page */
  linkedin_url: string
  website?: string | null
  country?: string
  industry?: string | null
  /** Optional start of the market profile (Settings → Brand & audience) */
  target_countries?: string[]
  target_industries?: string[]
}

export type CompanyUpdate = Partial<Omit<CompanyInput, 'target_countries' | 'target_industries'>>

/** One signed-in device (a sign-in session) of the current person */
export interface SignedInDevice {
  id: string
  /** e.g. "Chrome on Windows" */
  device: string
  method: 'password' | 'microsoft'
  created_at: string
  last_used_at: string
  expires_at: string
  /** The device making this request */
  current: boolean
}

export type Gender = 'female' | 'male' | 'custom'

/** Sign-up page 1 (and joining by invitation): the person's own details */
export interface PersonalDetailsInput {
  first_name: string
  last_name: string
  /** YYYY-MM-DD */
  date_of_birth: string
  gender: Gender
  gender_custom: string
  /** International format, e.g. +971 50 123 4567 */
  phone: string
}

/** Reply to a sign-up or reset request. dev_link only in local development without a mail server. */
export interface LinkRequested {
  requested: boolean
  email?: string
  dev_link?: string
}

export interface InvitationInfo {
  email: string
  company: string
}

export interface SegmentSettings {
  decision_seniority: string[]
  decision_titles: string[]
  tech_functions: string[]
  partner_functions: string[]
}

export interface PerformanceSettings {
  min_history: number
  min_slot_posts: number
  cut_high: number
  cut_above: number
  cut_average: number
  cut_below: number
  trend_threshold: number
}

export interface BrandSettings {
  company_summary: string
  website: string
  services: string[]
  target_segments: string[]
  differentiators: string[]
  proof_points: string[]
  voice: string
  always: string[]
  avoid: string[]
  competitors: string[]
  languages: string[]
  example_posts: string[]
}

/** What the company saved for its market: empty values mean "automatic" (from the country presets) */
export interface MarketSettings {
  target_countries: string[]
  target_industries: string[]
  target_cities: string[]
  /** Countries whose public holidays the calendar also shows, as notes */
  holiday_countries: string[]
  time_zone: string
  currency: string
  /** 0 = Monday ... 6 = Sunday */
  work_days: number[]
  posting_start: number | null
  posting_end: number | null
  topics: MarketTopic[]
}

/** The market profile with every empty value filled in from the presets */
export interface MarketTopic {
  name: string
  /** Regular expressions matched in the lower-case caption */
  keywords: string[]
  industry: string
  rule: '' | 'opening' | 'fallback'
  covers: string[]
}

export interface MarketProfile {
  company_name: string
  target_countries: string[]
  target_country_names: string[]
  /** "United Arab Emirates", "Saudi Arabia and Qatar", or "your target market" */
  target_label: string
  target_cities: string[]
  target_industries: string[]
  target_industry_labels: string[]
  industry_keywords: string[]
  /** What a LinkedIn location must contain to count as the target market (lower case) */
  location_keywords: string[]
  holiday_countries: string[]
  /** Which target country a city belongs to ("riyadh" → "Saudi Arabia") */
  city_countries: Record<string, string>
  time_zone: string
  currency: string
  work_days: number[]
  posting_hours: { start: number; end: number }
  topics: MarketTopic[]
}

type SettingsSections = { segments: SegmentSettings; performance: PerformanceSettings; brand: BrandSettings; market: MarketSettings }

export interface AppSettings {
  /** The company these settings belong to */
  company_id?: number
  current: SettingsSections
  defaults: SettingsSections
  market: MarketProfile
}

export interface AiUsage {
  month_start_local: string
  runs: number
  failed_runs: number
  input_tokens: number
  output_tokens: number
  estimated_cost_usd: number
  /** This month by AIRun kind (post_chat, post_assist = Analyse and Compare, ideas, trends...), most runs first */
  by_feature: { kind: string; runs: number; failed: number; input_tokens: number; output_tokens: number; cost_usd: number }[]
  /** Runs per day for the last 30 days (company time), oldest first */
  days: { date: string; runs: number; failed: number }[]
  last_run: { kind: string; at: string; ok: boolean; error: string; page: string } | null
}

export interface AiToday {
  /** The AI service's allowance for the whole app; limit and left are null when it has no daily limit */
  service: { limit: number | null; used: number; left: number | null; resets_at: string }
  /** Each feature's runs for the chosen page in the last 24 hours, against its limit */
  page: { kind: string; used: number; limit: number }[] | null
}

export interface AiStatus {
  provider: 'anthropic' | 'openrouter'
  provider_label: string
  /** false: Trends and chat research read the News page's sources instead of searching the web */
  web_search: boolean
  configured: boolean
  model: string
  daily_limit_per_account: number
  /** Owners only (null for everyone else) */
  key_hint: string | null
  today: AiToday
  /** This company's usage and cost: owners only */
  usage: AiUsage | null
}

export type IdeaType = 'post' | 'campaign' | 'outreach' | 'brand' | 'seo_aeo' | 'leads' | 'sales'

/** founder_post / founder_profile: only on older leads (profiles are hidden); new leads can't use them */
export type LeadSource = 'company_post' | 'founder_post' | 'company_page' | 'founder_profile' | 'website' | 'referral' | 'event' | 'other'
export type LeadStage = 'new' | 'talking' | 'proposal' | 'won' | 'lost'

export interface LeadInput {
  account_id: number
  received_on: string
  source: LeadSource
  post_id: number | null
  company: string
  industry: string | null
  in_target_market: boolean | null
  role: string | null
  decision_maker: boolean | null
  service: string | null
  stage: LeadStage
  value: number | null
  closed_on: string | null
  notes: string | null
  how_heard: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  replied_at: string | null
  qualified: boolean | null
}

export interface Lead extends LeadInput {
  id: number
  is_qualified: boolean | null
  post_title: string | null
  post_topic: string | null
  post_format: string | null
  post_date: string | null
  updated_at: string
}
type Level = 'low' | 'medium' | 'high'

export interface Idea {
  type: IdeaType
  title: string
  what: string
  when: string
  who: string
  why: string[]
  novelty: string
  boost: string
  risk: string
  confidence: Level
  /** The AI's own estimate, 0-100 (older runs don't have it) */
  confidence_pct?: number | null
  confidence_reason: string
  effort: Level
  measure: { metric: string; period: string; target: string }
  draft_caption: string | null
  /** Post ideas: the format and topic (older runs don't have them) */
  format?: PlannedFormat | null
  topic?: string | null
  /** The news stories the idea builds on, from the News sources (older runs don't have them) */
  sources?: { title: string; url: string }[]
}

export interface IdeasRun {
  id: number
  account_id: number
  focus: string | null
  status: 'ok' | 'error'
  model: string
  input_tokens: number
  output_tokens: number
  cost_usd: number
  result: { situation: string; ideas: Idea[]; data_gaps: string[] } | null
  error: string | null
  created_by: string | null
  created_at: string
}

export interface PageChecklistData {
  items: Record<string, { done: boolean; note?: string | null }>
}
export type CompetitorSegment = 'software' | 'erp' | 'edtech' | 'it_services' | 'agency' | 'other'
export interface Competitor {
  id: string
  name: string
  segment: CompetitorSegment
  website?: string | null
  linkedin_url?: string | null
  followers?: number | null
  posts_per_week?: number | null
  topics?: string | null
  positioning?: string | null
  strengths?: string | null
  opportunity?: string | null
  checked_on?: string | null
}
export interface CompetitorsData {
  competitors: Competitor[]
}
export interface AccountDocs {
  page_checklist: PageChecklistData
  competitors: CompetitorsData
}
export interface AccountDoc<K extends keyof AccountDocs> {
  kind: K
  data: AccountDocs[K]
  updated_by: string | null
  updated_at: string | null
}

export type DecisionStatus = 'later' | 'not_implemented' | 'implemented'
export type Verdict = 'worked' | 'no_change' | 'didnt_work'

/** The page's numbers over a period (30 days before or after a suggestion was implemented) */
export interface PageNumbers {
  checkpoint: string
  posts: number
  median_impressions: number | null
  median_engagement_rate: number | null
  new_followers: number | null
  page_views: number | null
}

/** An implemented or not-implemented suggestion, kept after the suggestion itself is gone */
export interface SuggestionRecord {
  id: number
  key: string
  title: string
  area: string
  status: 'implemented' | 'not_implemented'
  decided_at: string
  decided_by: string | null
  /** What the app saw when it moved the suggestion by itself; empty when someone marked it */
  how: string
  verdict: Verdict | null
  note: string
  verdict_at: string | null
  /** Only for implemented suggestions */
  before: PageNumbers | null
  after: PageNumbers | null
  measured_until: string | null
  measure_complete: boolean
}
export interface Decision {
  key: string
  status: DecisionStatus
  until: string | null
  decided_by: string | null
  updated_at: string
}

/** Brand trends from the web or the News sources, one run = a few ideas with their sources */
export type TrendType = 'industry' | 'policy' | 'news' | 'linkedin' | 'culture' | 'design' | 'format' | 'calendar' | 'voice'
export interface TrendIdea {
  title: string
  trend_type: TrendType
  trend: string
  angle: string
  service: string
  /** Short audience names; older runs used the keys schools, smes, tech and partners */
  audiences: string[]
  avoid_for: string | null
  format: string
  look: string
  image_prompt: string
  voice: 'company page' | 'founder'
  use_by: string
  risks: string[]
  confidence: 'high' | 'medium' | 'low'
  confidence_pct?: number | null
  sources: { title: string; url: string; date: string | null }[]
}
export interface TrendsRun extends Omit<IdeasRun, 'result'> {
  result: { ideas: TrendIdea[]; skipped: string[]; searches: number } | null
}
export interface TrendsState {
  configured: boolean
  /** false: trends come from the News page's sources, not a web search */
  web_search: boolean
  latest: TrendsRun | null
  runs_today: number
  daily_limit: number
  /** What the AI service still allows the whole app today (null: no daily limit) */
  service_left: number | null
  /** a run is being written in the background; ask again until it's false */
  running: boolean
  /** why the last run failed, while nothing newer has finished */
  error: string | null
}

export interface IdeasState {
  configured: boolean
  latest: IdeasRun | null
  runs_today: number
  daily_limit: number
  service_left: number | null
  running: boolean
  error: string | null
}

/** draft -> approved (ready to post at its planned time) -> published (marked as posted) */
export type PlannedStatus = 'draft' | 'approved' | 'published'

export const PLANNED_FORMATS = ['text', 'image', 'carousel', 'video', 'article', 'poll'] as const
export type PlannedFormat = (typeof PLANNED_FORMATS)[number]

export interface PlannedDetails {
  document_title?: string
  slides?: { headline: string; body: string }[]
  carousel_theme?: 'brand' | 'dark' | 'light'
  carousel_accent?: string
  subtitles?: boolean
  title?: string
  link?: string
  question?: string
  options?: string[]
  duration?: '1d' | '3d' | '1w' | '2w'
}

export interface PlannedPost {
  id: number
  ref: string | null
  account_id: number
  format: PlannedFormat
  goal: PostGoal | null
  details: PlannedDetails
  has_media: boolean
  media_name: string | null
  caption: string
  /** Image posts: 1 image, or 2 to 20 posted as a multi-image post, in posting order */
  images: PlannedImage[]
  /** Targeted post: shown in the feed only to followers in these countries ([] = everyone) */
  target_geos: PlannedTarget[]
  target_industries: PlannedTarget[]
  target_seniorities: PlannedTarget[]
  scheduled_at: string | null
  scheduled_at_local: string | null
  scheduled_day_local: string | null
  scheduled_slot_local: string | null
  status: PlannedStatus
  topic: string | null
  industry: string | null
  keywords: string[]
  approved_at: string | null
  /** Scheduled posting: the app posts it by itself at scheduled_at (text, image, link, poll on a connected page) */
  auto_publish: boolean
  /** Until then posting it is the app's job; after it, someone has to act */
  auto_publish_until: string | null
  /** Why a scheduled post didn't go out */
  publish_error: string | null
  published_at: string | null
  linkedin_urn: string | null
  post_id: number | null
}

export interface PlannedImage {
  /** Changes whenever the file does, so its address is safe to cache */
  id: string
  alt: string | null
}

/** One image in the new list sent to the planner: a stored one, or a new file (index into the files sent) */
export type PlannedImageSlot = { keep: string; alt: string | null } | { new: number; alt: string | null }

export interface PlannedPostInput {
  account_id: number
  format: PlannedFormat
  details: PlannedDetails
  caption: string
  /** LinkedIn geo codes from the page's follower countries ([] = everyone) */
  target_geos: string[]
  target_industries: string[]
  target_seniorities: string[]
  scheduled_at: string | null
  goal: PostGoal
  topic: string | null
  industry: string | null
  keywords: string[]
  /** The AI idea the post was started from, so the idea moves to Tracking (new posts only) */
  suggestion_key?: string
}

export type PostGoal = 'brand' | 'sales' | 'engagement'
export const POST_GOALS: { value: PostGoal; label: string; hint: string }[] = [
  { value: 'brand', label: 'Brand', hint: 'Brand awareness: get known to the right people in your target market' },
  { value: 'sales', label: 'Sales', hint: 'Bring in enquiries (comments, DMs, demo requests) and move people towards a deal' },
  { value: 'engagement', label: 'Engagement', hint: 'Start conversations and grow the community' },
]

export interface Account {
  id: number
  name: string
  /** The app works with company pages only */
  kind: 'company'
  linkedin_url: string | null
  is_test: boolean
}

/** A page's connection to LinkedIn's API and its data sync */
export interface LinkedInStatus {
  connected: boolean
  /** The server has the LinkedIn app's keys */
  configured: boolean
  page_urn?: string | null
  /** The LinkedIn member manages several pages: the owner picks this account's */
  choices?: { urn: string; name: string }[]
  connected_at?: string
  /** When the connection stops working unless the page is connected again (null: it renews itself) */
  ends_at?: string | null
  days_left?: number | null
  sync_status?: '' | 'running' | 'ok' | 'failed'
  last_synced_at?: string | null
  sync_error?: string
  sync_summary?: { posts_created?: number; posts_updated?: number; snapshots?: number; days?: number }
  /** LinkedIn allowed posting as the page (Post now); false for connections made before posting was added */
  can_post?: boolean
}

/** The app's LinkedIn API calls today against its daily budget (LinkedIn's limits reset at midnight UTC) */
export interface LinkedInUsage {
  calls_today: number
  limit: number
  /** Automatic syncing has stopped for today */
  paused: boolean
  /** LinkedIn refused a call today: a limit was reached */
  throttled: boolean
  resets_at: string
  days: { date: string; calls: number }[]
  last_sync: { at: string; page: string; calls: number; ok: boolean; error: string } | null
}

export interface Classification {
  label: string
  baseline: string
  percentile?: number
}

export type Snapshot = {
  id: number
  post_id: number
  checkpoint: Checkpoint
  captured_at: string
  notes: string | null
  engagements: number | null
  engagement_rate: number | null
  click_rate: number | null
} & Record<MetricField, number | null>

export interface PostSummary {
  id: number
  ref: string | null
  account_id: number
  post_url: string | null
  linkedin_post_id: string | null
  author: string | null
  published_at: string
  published_at_local: string
  day_local: string
  slot_local: string | null
  time_known: boolean
  targeted: boolean | null
  format: PostFormat
  topic: string | null
  topic_suggested: boolean
  industry: string | null
  keywords: string[]
  hashtags: string[]
  caption: string | null
  notes: string | null
  goal?: PostGoal | null
}

export const DIMENSIONS = ['location', 'industry', 'seniority', 'job_title', 'job_function', 'company_size', 'company'] as const
export type Dimension = (typeof DIMENSIONS)[number]

export interface Shares {
  target_share: number | null
  industry_share: number | null
  decision_maker_share: number | null
  tech_share?: number | null
  partner_share?: number | null
}

export interface AudienceRow {
  dimension: Dimension
  value: string
  pct: number
}

export interface Post extends PostSummary {
  snapshots: Snapshot[]
  audience: AudienceRow[]
  audience_captured_at: string | null
  shares: Shares
  classification?: Classification | null
}

export interface AudienceStats {
  posts_with_audience: number
  median_target_share: number | null
  median_industry_share: number | null
  median_decision_maker_share: number | null
  median_target_impressions: number | null
  median_industry_impressions: number | null
}

export interface PageAudienceRow {
  /** 'country': LinkedIn's exact per-country counts, stored by the API sync */
  dimension: Dimension | 'country'
  value: string
  count: number | null
  pct: number | null
}

/** One chosen target of a planned post: a LinkedIn id and its name */
export interface PlannedTarget {
  code: string
  name: string
}

export type TargetField = 'target_geos' | 'target_industries' | 'target_seniorities'

/** The page's followers by country, industry and seniority, for targeting a post (from the last LinkedIn sync) */
export interface TargetOptions {
  followers: number | null
  geos: TargetOption[]
  industries: TargetOption[]
  seniorities: TargetOption[]
}

export interface TargetOption extends PlannedTarget {
  followers: number | null
}

export interface PageAudienceSnapshot {
  as_of: string
  audience: 'followers' | 'visitors'
  total: number | null
  rows: PageAudienceRow[]
  shares: Shares
}

export interface PostInput {
  account_id: number
  post_url: string | null
  author: string | null
  published_at: string
  time_known?: boolean
  format: PostFormat
  topic: string | null
  industry: string | null
  keywords: string[]
  hashtags: string[]
  caption: string | null
  notes: string | null
}

export type SnapshotInput = Partial<Record<MetricField, number | null>> & {
  captured_at?: string | null
  notes?: string | null
}

export interface Overview extends AudienceStats {
  checkpoint: string
  suggested_checkpoint: Checkpoint
  posts_total: number
  posts_time_unknown: number
  posts_untagged: number
  posts_topic_suggested: number
  posts_at_checkpoint: number
  median_impressions: number | null
  median_engagement_rate: number | null
  median_click_rate: number | null
  total_clicks: number | null
  total_followers_gained: number | null
}


export interface DueSnapshot {
  post_id: number
  topic: string | null
  format: PostFormat
  checkpoint: Checkpoint
  due_at: string
  due_at_local: string
  hours_late: number
  closes_at: string
  closes_at_local: string
}

export interface Suggestion {
  id: string
  category: 'data' | 'timing' | 'format' | 'topic' | 'consistency' | 'trend' | 'page' | 'lead'
  priority: 'high' | 'medium' | 'low'
  title: string
  when: string
  who: string
  why: string[]
  boost: string
  risk: string
  /** pct: measured share of the posts it rests on that back it (only data-based suggestions have one) */
  confidence: { level: 'high' | 'medium' | 'low'; reason: string; pct?: number | null }
  measure: { metric: string; period: string; target: string }
  action: { label: string; to: string } | null
  progress: { done: number; total: number; label: string } | null
  topic?: string | null
}

export interface SimilarResult {
  topic: string | null
  count: number
  with_numbers: number
  median_impressions: number | null
  verdict: 'above' | 'below' | 'similar' | null
  posts: { id: number; hook: string; published: string; impressions: number | null }[]
}
export interface SimilarResponse {
  checkpoint: string
  baseline: number | null
  results: Record<string, SimilarResult>
}

export interface SuggestionsResult {
  metric: string
  metric_label: string
  baseline: number | null
  checkpoint?: string
  generated_at?: string
  suggestions: Suggestion[]
  /** The slot, format and topic that beat the typical post by 10%+: Content's post ideas show the ones they follow */
  levers?: Levers | null
}

export interface Levers {
  slot: { day: string; slot: string; lift: number; posts: number; next_at: string | null } | null
  format: { format: string; name: string; planned: PlannedFormat | null; lift: number; posts: number } | null
  topic: { topic: string; lift: number; posts: number } | null
}

/** Company knowledge base (shared by the workspace): sources split into searchable chunks */
export interface KnowledgeSource {
  id: number
  title: string
  kind: 'text' | 'file'
  file_name: string | null
  chars: number
  chunks: number
  /** Empty = applies to every account */
  account_ids: number[]
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  content?: string
  sections?: number
}
export interface KnowledgeList {
  sources: KnowledgeSource[]
  total_chunks: number
  max_chars: number
}
export interface KnowledgeHit {
  source_id: number
  source_title: string
  heading: string
  text: string
  score: number
}

/** Planning posts from the Excel template: every row checked, ready rows saved as Unpublished on confirm */
export interface PlanImportRow {
  row: number
  status: 'ready' | 'error' | 'duplicate'
  problems: string[]
  format: string | null
  goal: PostGoal | null
  scheduled_at: string | null
  caption: string
}

export interface PlanImportResult {
  rows: PlanImportRow[]
  ready: number
  errors: number
  duplicates: number
  created: number
  refs: string[]
}

export interface ImportResult {
  posts_created: number
  posts_updated: number
  snapshots_saved: number
  errors: { row: number; error: string }[]
}

export interface ExportFileResult {
  file: string
  kind: 'content' | 'followers' | 'visitors' | 'competitors' | null
  exported_on?: string
  errors: string[]
  skipped?: string
  days_saved?: number
  days_new?: number
  days_changed?: number
  days_unchanged?: number
  posts_created?: number
  posts_updated?: number
  posts_unchanged?: number
  snapshots_saved?: number
  snapshots_kept_manual?: number
  posts_too_new?: number
  demographic_rows?: number
  demographic_total?: number
  demographic_status?: 'new' | 'changed' | 'unchanged'
}

export interface CompareExplanation {
  summary: string
  reasons: { reason: string; confidence: 'high' | 'medium' | 'low'; confidence_pct?: number | null }[]
  try_next: string[]
  caveats: string[]
}

export interface VisualPrompt {
  prompt: string
  settings: string[]
  tips: string[]
}
export interface CarouselPrompts {
  document_title: string
  style: string
  slides: { headline: string; body: string; prompt: string }[]
  tips: string[]
}
export type AnalysePart = 'text' | 'visual' | 'timing' | 'poll'

export interface PostAssistResult {
  text: {
    improved_text: string
    what_changed: string[]
    quick_fixes: { kind: 'hashtags' | 'shorter'; title: string; text: string }[]
  } | null
  visual: { notes: string[]; prompt: VisualPrompt | null; slide_prompts: CarouselPrompts | null } | null
  timing: { verdict: string; suggestions: string[]; suggested_time: string | null } | null
  poll: { question: string; options: string[]; notes: string[] } | null
  cautions: string[]
}

export interface PostAssistRun {
  id: number
  status: string
  model: string
  cost_usd: number
  input_tokens: number | null
  output_tokens: number | null
  result: PostAssistResult
  created_at: string
}

export type ComparePostsRun = Omit<PostAssistRun, 'result'> & { result: CompareExplanation }

export interface ChatTurn {
  message: string
  questions: { question: string; options: string[] }[]
  draft_text: string | null
  sources?: { title: string; url: string }[]
  searches?: number
}

export interface ExportImportResult {
  account: string
  files: ExportFileResult[]
}

export interface PageDay {
  date: string
  impressions: number | null
  unique_impressions: number | null
  clicks: number | null
  reactions: number | null
  comments: number | null
  reposts: number | null
  page_views: number | null
  unique_visitors: number | null
  new_followers: number | null
}

/** holiday: a public holiday in the target market (a day off); other_holiday: one in an "also show" country (a note) */
export type CalendarKind = 'holiday' | 'other_holiday' | 'period' | 'event' | 'awareness' | 'business'

export interface CalendarItem {
  start: string
  end: string
  title: string
  kind: CalendarKind
  /** The country's name; '' for dates that apply everywhere (Ramadan, awareness days) */
  country: string
  /** 'ramadan' or 'summer' for those periods */
  tag: string | null
  status: 'confirmed' | 'expected'
  note: string
}

export interface CalendarPost {
  id: number
  ref: string | null
  account_id: number
  date: string
  time: string | null
  format: string
  title: string
  impressions: number | null
  checkpoint: string | null
  vs_typical: number | null
}

export interface CalendarPlanned {
  id: number
  ref: string | null
  date: string
  time: string
  slot: string
  format: string
  status: string
  title: string
}

export type EffectVerdict = 'better' | 'worse' | 'no_clear_difference' | 'too_few' | 'untested'

export interface TimingEffect {
  key: string
  label: string
  posts: number
  lift: number
  low: number
  high: number
  verdict: EffectVerdict
}

export interface TimingBacktest {
  ran: boolean
  reason?: string
  train?: number
  test?: number
  improvement_pct?: number
  verdict?: 'helps' | 'no_difference' | 'worse'
  text?: string
}

export interface DateAdvice {
  date: string
  weekday: string
  labels: string[]
  weekend: boolean
  best_slot: string
  best_lift: number
  clear: boolean
  slots: { slot: string; lift: number; posts: number }[]
  date_lift: number
  date_posts: number
  test_slot: string | null
}

export type CalendarTiming =
  | { ready: false; posts_used: number; reason: string }
  | { ready: true; posts_used: number; backtest: TimingBacktest; special: Record<string, TimingEffect>; days: Record<string, DateAdvice> }

export interface CalendarData {
  from: string
  to: string
  posts: CalendarPost[]
  planned: CalendarPlanned[]
  items: CalendarItem[]
  timing: CalendarTiming
  dates_cover: [number, number]
  /** Target or "also show" countries whose holidays aren't listed yet */
  holidays_missing: string[]
}

export type SettingsSection = 'segments' | 'performance' | 'brand' | 'market'
export type PostAssistBody = {
  account_id: number
  format: string
  caption: string
  topic: string | null
  industry: string | null
  goal?: PostGoal | null
  focus: AnalysePart[]
  scheduled_at: string | null
  details: PlannedDetails
  media_attached: boolean
}
export type PostChatBody = {
  account_id: number
  format: string
  caption: string
  topic: string | null
  industry: string | null
  goal?: PostGoal | null
  messages: { role: 'user' | 'assistant'; content: string }[]
  web_search?: boolean
}
export type PostChatRun = Omit<PostAssistRun, 'result'> & { result: ChatTurn }

// ---- News page (GET /news/topics, GET /news)
export type NewsScope = 'world' | 'market'
export interface NewsTopic {
  key: string
  label: string
  /** Read from worldwide feeds only: no market version */
  worldwide_only: boolean
}
export interface NewsTopics {
  topics: NewsTopic[]
  /** The company's target market ("United Arab Emirates"); null when it has no target countries */
  market_label: string | null
}
export interface NewsArticle {
  title: string
  url: string
  /** The publisher's name */
  source: string
  published_at: string | null
  summary: string
  image: string | null
  /** Which of our sources found it */
  provider: string
}
export interface NewsSourceState {
  key: string
  name: string
  count: number
  ok: boolean
  /** Why it brought nothing this time (limit reached, not available) */
  note: string | null
  updated_at: string | null
}
export interface NewsList {
  topic: string
  scope: NewsScope
  articles: NewsArticle[]
  sources: NewsSourceState[]
}
