import { axiosAuth, BASE_URL, tryRefresh } from './axios'
import API_ENDPOINTS from './api-config'
import type {
  Account,
  AccountDoc,
  AccountDocs,
  AppSettings,
  AudienceRow,
  CalendarData,
  CalendarItem,
  Checkpoint,
  CheckpointQ,
  AiStatus,
  Decision,
  DecisionStatus,
  SuggestionRecord,
  Verdict,
  DueSnapshot,
  ExportImportResult,
  IdeasRun,
  IdeasState,
  LinkedInStatus,
  LinkedInUsage,
  ImportResult,
  PlanImportResult,
  KnowledgeHit,
  KnowledgeList,
  KnowledgeSource,
  TrendsRun,
  TrendsState,
  Lead,
  LeadInput,
  Me,
  Overview,
  PageAudienceSnapshot,
  PageDay,
  PlannedImageSlot,
  TargetCountries,
  PlannedPost,
  PlannedPostInput,
  Post,
  PostAssistRun,
  ComparePostsRun,
  PostInput,
  SimilarResponse,
  Snapshot,
  SnapshotInput,
  SuggestionsResult,
  TeamData,
  Invitation,
  InvitationInfo,
  LinkRequested,
  PersonalDetailsInput,
  CompanyInput,
  SignedInDevice,
  InviteInput,
  Company,
  CompanyUpdate,
  PostAssistBody,
  PostChatBody,
  PostChatRun,
  SettingsSection,
  NewsList,
  NewsScope,
  NewsTopics,
} from '@/types/api'

export * from '@/types/api'
export { ApiError } from './api-error'

function withAttachment(body: Record<string, unknown>, file: File): FormData {
  const form = new FormData()
  for (const [k, v] of Object.entries(body)) {
    if (v == null) continue
    form.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v))
  }
  form.append('attachment', file)
  return form
}

function fileForm(file: File): FormData {
  const form = new FormData()
  form.append('file', file)
  return form
}

// ---------------------------- Auth & team ------------------------------------------------- //

export async function getMe(): Promise<Me> {
  let res = await axiosAuth.get<Me>(API_ENDPOINTS.AUTH.GET_ME)
  // The access token lasts minutes: if it has run out, renew it once with the refresh token and ask again
  if (!res.data.user && (await tryRefresh())) res = await axiosAuth.get<Me>(API_ENDPOINTS.AUTH.GET_ME)
  return res.data
}

export async function login(body: { email: string; password: string }): Promise<{ signed_in: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_LOGIN, body)
  return res.data
}

export async function logout(): Promise<{ signed_out: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_LOGOUT)
  return res.data
}

export async function changePassword(body: { current: string; new: string }): Promise<{ changed: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_PASSWORD, body)
  return res.data
}

/** Permanently delete your own account (for the company's owner: with the whole company). Signs out. */
export async function deleteAccount(body: { password: string; company_name: string }): Promise<{ deleted: boolean; company_deleted: string | null }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_DELETE_ACCOUNT, body)
  return res.data
}

export async function getSessions(): Promise<SignedInDevice[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.AUTH.GET_SESSIONS)
  return res.data
}

export async function signOutSession(id: string): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.AUTH.DELETE_SESSION(id))
}

export async function signOutOtherSessions(): Promise<{ signed_out: number }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_SIGN_OUT_OTHERS)
  return res.data
}

export async function getInvitation(token: string): Promise<InvitationInfo> {
  const res = await axiosAuth.get(API_ENDPOINTS.AUTH.GET_INVITATION, { params: { token } })
  return res.data
}

export async function signup(body: PersonalDetailsInput & { token: string; password: string }): Promise<{ signed_in: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_SIGNUP, body)
  return res.data
}

/** Create an account (a new company and its admin). Same reply whether or not the email has an account. */
export async function register(body: PersonalDetailsInput & { email: string; password: string }): Promise<LinkRequested> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_REGISTER, body)
  return res.data
}

/** Confirm the email: creates the account and signs in */
export async function confirmRegistration(token: string): Promise<{ signed_in: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_REGISTER_CONFIRM, { token })
  return res.data
}

/** Same reply whether or not the email has an account */
export async function requestPasswordReset(email: string): Promise<LinkRequested> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_RESET_REQUEST, { email })
  return res.data
}

/** The account a reset link is for, if the link still works */
export async function checkPasswordReset(token: string): Promise<{ email: string }> {
  const res = await axiosAuth.get(API_ENDPOINTS.AUTH.GET_RESET_CHECK, { params: { token } })
  return res.data
}

export async function resetPassword(body: { token: string; password: string }): Promise<{ signed_in: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_RESET, body)
  return res.data
}

/** The company's team: its super admin, its admins, and (for the super admin) pending invitations */
export async function getTeam(): Promise<TeamData> {
  const res = await axiosAuth.get(API_ENDPOINTS.TEAM.GET_TEAM)
  return res.data
}

/** Invite an admin (super admin only) */
export async function inviteTeamMember(body: InviteInput): Promise<Invitation> {
  const res = await axiosAuth.post(API_ENDPOINTS.TEAM.POST_MEMBER, body)
  return res.data
}

export async function revokeInvitation(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.TEAM.INVITATION(id))
}

export async function renewInvitation(id: number): Promise<Invitation> {
  const res = await axiosAuth.post(API_ENDPOINTS.TEAM.RENEW_INVITATION(id))
  return res.data
}

/** Remove an admin from the company (super admin only) */
export async function removeTeamMember(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.TEAM.DELETE_MEMBER(id))
}

/** Make an admin the super admin; the current super admin becomes an admin (super admin only) */
export async function transferOwnership(id: number): Promise<{ company_id: number; super_admin_id: number }> {
  const res = await axiosAuth.post(API_ENDPOINTS.TEAM.POST_TRANSFER_OWNERSHIP(id))
  return res.data
}

/** The LinkedIn page the app opens on for everyone in the company (a company setting) */
export async function setDefaultAccount(accountId: number): Promise<Company> {
  const res = await axiosAuth.put(API_ENDPOINTS.COMPANY.MINE, { default_account_id: accountId })
  return res.data
}

/** Your own company's details */
export async function getMyCompany(): Promise<Company> {
  const res = await axiosAuth.get(API_ENDPOINTS.COMPANY.MINE)
  return res.data
}

export type SetupStepKey = 'brand' | 'audience' | 'linkedin' | 'knowledge' | 'team'
export interface CompanySetup {
  steps: { key: SetupStepKey; done: boolean }[]
  done: number
  total: number
}

/** The company's first steps, each checked against what it has really done */
export async function getCompanySetup(): Promise<CompanySetup> {
  const res = await axiosAuth.get(API_ENDPOINTS.COMPANY.SETUP)
  return res.data
}

/** Add your company (when you have none): you become its owner */
export async function createMyCompany(body: CompanyInput): Promise<Company> {
  const res = await axiosAuth.post(API_ENDPOINTS.COMPANY.MINE, body)
  return res.data
}

/** Without a company: join the one that invited you */
export async function acceptInvitation(id: number): Promise<{ joined: boolean }> {
  const res = await axiosAuth.post(API_ENDPOINTS.AUTH.POST_ACCEPT_INVITATION(id))
  return res.data
}

/** Change your company's details (super admin only) */
export async function updateMyCompany(body: CompanyUpdate): Promise<Company> {
  const res = await axiosAuth.put(API_ENDPOINTS.COMPANY.MINE, body)
  return res.data
}

// ---------------------------- Accounts ---------------------------------------------------- //

export async function getAccounts(): Promise<Account[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.GET_ACCOUNTS)
  return res.data
}

export async function createAccount(body: Omit<Account, 'id'>): Promise<Account> {
  const res = await axiosAuth.post(API_ENDPOINTS.ACCOUNTS.POST_ACCOUNT, body)
  return res.data
}

/** A page's name and LinkedIn link (owner) */
export async function editPage({ id, ...body }: { id: number; name: string; linkedin_url: string }): Promise<Account> {
  const res = await axiosAuth.put(API_ENDPOINTS.ACCOUNTS.ACCOUNT(id), body)
  return res.data
}

/** Remove a page and everything under it (owner). The last page can't be removed. */
export async function removePage(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.ACCOUNTS.ACCOUNT(id))
}

/** The owner deletes the company and all its data, and keeps their own account */
export async function deleteCompany(body: { password: string; company_name: string }): Promise<{ company_deleted: string; members_removed: number }> {
  const res = await axiosAuth.post(API_ENDPOINTS.COMPANY.DELETE, body)
  return res.data
}

export async function getTargetCountries(accountId: number): Promise<TargetCountries> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.TARGET_COUNTRIES(accountId))
  return res.data
}

export async function getPageAudience(accountId: number): Promise<PageAudienceSnapshot[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.PAGE_AUDIENCE(accountId))
  return res.data
}

export async function getPageDaily(accountId: number): Promise<PageDay[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.GET_PAGE_DAILY(accountId))
  return res.data
}

export async function getLinkedIn(accountId: number): Promise<LinkedInStatus> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.LINKEDIN(accountId))
  return res.data
}

/** LinkedIn's sign-in address; the browser goes there and comes back to Settings */
export async function connectLinkedIn(accountId: number): Promise<{ url: string }> {
  const res = await axiosAuth.post(API_ENDPOINTS.ACCOUNTS.LINKEDIN_CONNECT(accountId))
  return res.data
}

export async function chooseLinkedInPage({ accountId, urn }: { accountId: number; urn: string }): Promise<LinkedInStatus> {
  const res = await axiosAuth.post(API_ENDPOINTS.ACCOUNTS.LINKEDIN_PAGE(accountId), { urn })
  return res.data
}

/** onlyIfDue: when the app opens, sync only if the last attempt is a few hours old */
export async function syncLinkedIn({ accountId, onlyIfDue = false }: { accountId: number; onlyIfDue?: boolean }): Promise<LinkedInStatus> {
  const res = await axiosAuth.post(API_ENDPOINTS.ACCOUNTS.LINKEDIN_SYNC(accountId), { only_if_due: onlyIfDue })
  return res.data
}

export async function disconnectLinkedIn(accountId: number): Promise<LinkedInStatus> {
  const res = await axiosAuth.delete(API_ENDPOINTS.ACCOUNTS.LINKEDIN(accountId))
  return res.data
}

export async function getLinkedInUsage(): Promise<LinkedInUsage> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.LINKEDIN_USAGE)
  return res.data
}

export async function getAccountDoc<K extends keyof AccountDocs>(accountId: number, kind: K): Promise<AccountDoc<K>> {
  const res = await axiosAuth.get(API_ENDPOINTS.ACCOUNTS.DOC(accountId, kind))
  return res.data
}

export async function saveAccountDoc<K extends keyof AccountDocs>({ accountId, kind, data }: { accountId: number; kind: K; data: AccountDocs[K] }): Promise<AccountDoc<K>> {
  const res = await axiosAuth.put(API_ENDPOINTS.ACCOUNTS.DOC(accountId, kind), data)
  return res.data
}

// ---------------------------- Posts & numbers --------------------------------------------- //

export async function getPosts(params: { account_id?: number; format?: string; checkpoint?: CheckpointQ; metric?: string }): Promise<Post[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.POSTS.GET_POSTS, { params })
  return res.data
}

export async function getPost(id: number): Promise<Post> {
  const res = await axiosAuth.get(API_ENDPOINTS.POSTS.POST(id))
  return res.data
}

export async function createPost(body: PostInput): Promise<Post> {
  const res = await axiosAuth.post(API_ENDPOINTS.POSTS.POST_POST, body)
  return res.data
}

export async function updatePost({ id, body }: { id: number; body: PostInput }): Promise<Post> {
  const res = await axiosAuth.put(API_ENDPOINTS.POSTS.POST(id), body)
  return res.data
}

export async function deletePost(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.POSTS.POST(id))
}

export async function saveSnapshot({ postId, checkpoint, body }: { postId: number; checkpoint: Checkpoint; body: SnapshotInput }): Promise<Snapshot> {
  const res = await axiosAuth.put(API_ENDPOINTS.POSTS.SNAPSHOT(postId, checkpoint), body)
  return res.data
}

export async function deleteSnapshot({ postId, checkpoint }: { postId: number; checkpoint: Checkpoint }): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.POSTS.SNAPSHOT(postId, checkpoint))
}

export async function savePostAudience({ postId, rows }: { postId: number; rows: AudienceRow[] }): Promise<Post> {
  const res = await axiosAuth.put(API_ENDPOINTS.POSTS.PUT_AUDIENCE(postId), { rows })
  return res.data
}

export async function getKnowledge(accountId: number): Promise<KnowledgeList> {
  const res = await axiosAuth.get(API_ENDPOINTS.KNOWLEDGE.LIST, { params: { account_id: accountId } })
  return res.data
}

export async function getKnowledgeSource(id: number): Promise<KnowledgeSource> {
  const res = await axiosAuth.get(API_ENDPOINTS.KNOWLEDGE.ONE(id))
  return res.data
}

export async function addKnowledge({ title, content, file, accountIds }: { title: string; content?: string; file?: File; accountIds: number[] }): Promise<KnowledgeSource> {
  if (file) {
    const form = fileForm(file)
    if (title) form.append('title', title)
    form.append('account_ids', accountIds.join(','))
    const res = await axiosAuth.post(API_ENDPOINTS.KNOWLEDGE.LIST, form)
    return res.data
  }
  const res = await axiosAuth.post(API_ENDPOINTS.KNOWLEDGE.LIST, { title, content, account_ids: accountIds })
  return res.data
}

export async function updateKnowledge({ id, title, content, accountIds }: { id: number; title: string; content: string; accountIds: number[] }): Promise<KnowledgeSource> {
  const res = await axiosAuth.put(API_ENDPOINTS.KNOWLEDGE.ONE(id), { title, content, account_ids: accountIds })
  return res.data
}

export async function deleteKnowledge(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.KNOWLEDGE.ONE(id))
}

export async function searchKnowledge(q: string, accountId: number): Promise<{ query: string; results: KnowledgeHit[] }> {
  const res = await axiosAuth.get(API_ENDPOINTS.KNOWLEDGE.SEARCH, { params: { q, account_id: accountId } })
  return res.data
}

export const PLAN_TEMPLATE_URL = `${BASE_URL}${API_ENDPOINTS.PLANNER.IMPORT_TEMPLATE}`
export const CSV_TEMPLATE_URL = `${BASE_URL}${API_ENDPOINTS.IMPORT.CSV_TEMPLATE}`

export async function importPlan({ accountId, file, confirm }: { accountId: number; file: File; confirm: boolean }): Promise<PlanImportResult> {
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.POST_IMPORT, fileForm(file), { params: { account_id: accountId, confirm: confirm ? 1 : 0 } })
  return res.data
}

export async function importCsv({ accountId, file }: { accountId: number; file: File }): Promise<ImportResult> {
  const res = await axiosAuth.post(API_ENDPOINTS.IMPORT.POST_CSV, fileForm(file), { params: { account_id: accountId } })
  return res.data
}

export async function importLinkedInExport({
  accountId,
  files,
  exportedOn,
}: {
  accountId: number
  files: File[]
  exportedOn: string | null
}): Promise<ExportImportResult> {
  const form = new FormData()
  files.forEach((f) => form.append('files', f))
  if (exportedOn) form.append('exported_on', exportedOn)
  const res = await axiosAuth.post(API_ENDPOINTS.IMPORT.POST_LINKEDIN_EXPORT, form, { params: { account_id: accountId } })
  return res.data
}

// ---------------------------- Analytics & calendar ---------------------------------------- //

export async function getOverview(params: { account_id: number; checkpoint: CheckpointQ }): Promise<Overview> {
  const res = await axiosAuth.get(API_ENDPOINTS.ANALYTICS.GET_OVERVIEW, { params })
  return res.data
}

export async function getSuggestions(params: { account_id: number }): Promise<SuggestionsResult> {
  const res = await axiosAuth.get(API_ENDPOINTS.ANALYTICS.GET_SUGGESTIONS, { params })
  return res.data
}

export async function getDueSnapshots(params: { account_id: number }): Promise<DueSnapshot[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.ANALYTICS.GET_DUE_SNAPSHOTS, { params })
  return res.data
}

export async function getSimilarPosts(body: { account_id: number; queries: { key: string; text: string; topic?: string | null }[] }): Promise<SimilarResponse> {
  const res = await axiosAuth.post(API_ENDPOINTS.ANALYTICS.POST_SIMILAR_POSTS, body)
  return res.data
}

export async function getCalendar(params: { account_id: number; from: string; to: string }): Promise<CalendarData> {
  const res = await axiosAuth.get(API_ENDPOINTS.CALENDAR.GET_CALENDAR, { params })
  return res.data
}

export async function getCalendarItems(params: { from: string; to: string }): Promise<{ from: string; to: string; items: CalendarItem[] }> {
  const res = await axiosAuth.get(API_ENDPOINTS.CALENDAR.GET_CALENDAR_ITEMS, { params })
  return res.data
}

// ---------------------------- Leads ------------------------------------------------------- //

export async function getLeads(accountId: number): Promise<Lead[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.LEADS.GET_LEADS, { params: { account_id: accountId } })
  return res.data
}

export async function createLead(body: LeadInput): Promise<Lead> {
  const res = await axiosAuth.post(API_ENDPOINTS.LEADS.POST_LEAD, body)
  return res.data
}

export async function updateLead({ id, body }: { id: number; body: LeadInput }): Promise<Lead> {
  const res = await axiosAuth.put(API_ENDPOINTS.LEADS.LEAD(id), body)
  return res.data
}

export async function deleteLead(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.LEADS.LEAD(id))
}

export async function markLeadReplied(id: number): Promise<Lead> {
  const res = await axiosAuth.post(API_ENDPOINTS.LEADS.POST_REPLIED(id))
  return res.data
}

// ---------------------------- Settings ---------------------------------------------------- //


export async function getSettings(): Promise<AppSettings> {
  const res = await axiosAuth.get(API_ENDPOINTS.SETTINGS.GET_SETTINGS)
  return res.data
}

export async function saveSettings<K extends SettingsSection>({ section, body }: { section: K; body: AppSettings['current'][K] }): Promise<AppSettings['current'][K]> {
  const res = await axiosAuth.put(API_ENDPOINTS.SETTINGS.PUT_SECTION(section), body)
  return res.data
}

export async function resetSettings({ section }: { section: SettingsSection }): Promise<unknown> {
  const res = await axiosAuth.post(API_ENDPOINTS.SETTINGS.POST_RESET(section))
  return res.data
}

export async function getAiStatus(accountId?: number): Promise<AiStatus> {
  const res = await axiosAuth.get(API_ENDPOINTS.SETTINGS.GET_AI, { params: accountId ? { account_id: accountId } : {} })
  return res.data
}

// ---------------------------- Suggestions & AI -------------------------------------------- //

export async function getDecisions(accountId: number): Promise<Decision[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.SUGGESTIONS.DECISIONS, { params: { account_id: accountId } })
  return res.data
}

/** title / area: what the suggestion said, kept in the tracking record when it is implemented or not */
export async function saveDecision(body: {
  account_id: number
  key: string
  status: DecisionStatus | null
  title: string
  area: string
}): Promise<{ key: string; status: DecisionStatus | null }> {
  const res = await axiosAuth.put(API_ENDPOINTS.SUGGESTIONS.DECISIONS, body)
  return res.data
}

export async function checkSuggestions(body: { account_id: number; items: { key: string; title: string; area: string }[] }): Promise<{ moved: number }> {
  const res = await axiosAuth.post(API_ENDPOINTS.SUGGESTIONS.CHECK, body)
  return res.data
}

export async function getSuggestionRecords(accountId: number): Promise<SuggestionRecord[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.SUGGESTIONS.RECORDS, { params: { account_id: accountId } })
  return res.data
}

export async function saveVerdict({ id, ...body }: { id: number; verdict: Verdict | null; note: string }): Promise<SuggestionRecord> {
  const res = await axiosAuth.put(API_ENDPOINTS.SUGGESTIONS.RECORD(id), body)
  return res.data
}

export async function getTrends(accountId: number): Promise<TrendsState> {
  const res = await axiosAuth.get(API_ENDPOINTS.AI.TRENDS, { params: { account_id: accountId } })
  return res.data
}

export async function findTrends(accountId: number): Promise<TrendsRun> {
  const res = await axiosAuth.post(API_ENDPOINTS.AI.TRENDS, { account_id: accountId })
  return res.data
}

export async function getIdeas(accountId: number): Promise<IdeasState> {
  const res = await axiosAuth.get(API_ENDPOINTS.AI.IDEAS, { params: { account_id: accountId } })
  return res.data
}

export async function generateIdeas(body: { account_id: number; focus: string | null }): Promise<IdeasRun> {
  const res = await axiosAuth.post(API_ENDPOINTS.AI.IDEAS, body)
  return res.data
}

export async function getPostAssistStatus(accountId: number): Promise<{ configured: boolean; runs_today: number; daily_limit: number; service_left: number | null }> {
  const res = await axiosAuth.get(API_ENDPOINTS.AI.POST_ASSIST, { params: { account_id: accountId } })
  return res.data
}

export async function analysePost({ body, attachment }: { body: PostAssistBody; attachment?: File | null }): Promise<PostAssistRun> {
  const res = await axiosAuth.post(API_ENDPOINTS.AI.POST_ASSIST, attachment ? withAttachment(body, attachment) : body)
  return finished(res.data)
}

export async function comparePosts(body: { account_id: number; post_ids: number[]; checkpoint: CheckpointQ }): Promise<ComparePostsRun> {
  const res = await axiosAuth.post(API_ENDPOINTS.AI.COMPARE_POSTS, body)
  return finished(res.data)
}

export async function getPostChatStatus(accountId: number): Promise<{
  configured: boolean
  web_search: boolean
  messages_today: number
  daily_limit: number
  session_limit: number
  service_left: number | null
}> {
  const res = await axiosAuth.get(API_ENDPOINTS.AI.POST_CHAT, { params: { account_id: accountId } })
  return res.data
}

export async function sendPostChat({ body, attachment }: { body: PostChatBody; attachment?: File | null }): Promise<PostChatRun> {
  const res = await axiosAuth.post(API_ENDPOINTS.AI.POST_CHAT, attachment ? withAttachment(body, attachment) : body)
  return finished(res.data)
}

/** Analyse, Chat and Compare answer at once with the run still "running" (a free model can take minutes, longer
 * than the server lets one request last). Ask again every few seconds until it's done; a failed run throws its reason. */
async function finished<T extends { id: number; status: string; error: string | null }>(run: T): Promise<T> {
  const giveUp = Date.now() + 8 * 60_000
  while (run.status === 'running') {
    if (Date.now() > giveUp) throw new Error('The AI is taking too long to answer. Try again.')
    await new Promise((r) => setTimeout(r, 2500))
    run = (await axiosAuth.get<T>(API_ENDPOINTS.AI.RUN(run.id))).data
  }
  if (run.status === 'error') throw new Error(run.error || 'The AI could not answer. Try again.')
  return run
}

// ---------------------------- Publishing -------------------------------------------------- //

export async function getPlannedPosts(accountId: number): Promise<PlannedPost[]> {
  const res = await axiosAuth.get(API_ENDPOINTS.PLANNER.GET_PLANNED, { params: { account_id: accountId } })
  return res.data
}

export async function createPlannedPost(body: PlannedPostInput): Promise<PlannedPost> {
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.POST_PLANNED, body)
  return res.data
}

export async function updatePlannedPost({ id, body }: { id: number; body: PlannedPostInput }): Promise<PlannedPost> {
  const res = await axiosAuth.put(API_ENDPOINTS.PLANNER.PLANNED(id), body)
  return res.data
}

export async function deletePlannedPost(id: number): Promise<void> {
  await axiosAuth.delete(API_ENDPOINTS.PLANNER.PLANNED(id))
}

/** Approve (now = it goes out now; auto = the app posts it at its planned time) or withdraw approval */
export async function plannedPostAction({ id, action, now, auto }: { id: number; action: 'approve' | 'unapprove'; now?: boolean; auto?: boolean }): Promise<PlannedPost> {
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.POST_ACTION(id, action), action === 'approve' ? { now: !!now, auto: !!auto } : undefined)
  return res.data
}

/** Post now: the app posts the planned post on the company page and starts tracking it */
export async function publishPlanned(id: number): Promise<PlannedPost> {
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.POST_ACTION(id, 'publish'))
  return res.data
}

export async function markPlannedPosted({ id, postUrl }: { id: number; postUrl: string }): Promise<PlannedPost> {
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.POST_MARK_POSTED(id), { post_url: postUrl })
  return res.data
}

/** Set an image post's images in one step: `layout` in posting order, `files` the new images it points at */
export async function setPlannedImages({ id, layout, files }: { id: number; layout: PlannedImageSlot[]; files: File[] }): Promise<PlannedPost> {
  const form = new FormData()
  form.append('layout', JSON.stringify(layout))
  files.forEach((f) => form.append('files', f))
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.IMAGES(id), form)
  return res.data
}

export async function uploadPlannedMedia({ id, file }: { id: number; file: File }): Promise<PlannedPost> {
  const res = await axiosAuth.post(API_ENDPOINTS.PLANNER.MEDIA(id), fileForm(file))
  return res.data
}

export function getPlannedImageUrl(id: number, imageId: string): string {
  return `${BASE_URL}${API_ENDPOINTS.PLANNER.IMAGE(id, imageId)}`
}

export function getPlannedMediaUrl(id: number): string {
  return `${BASE_URL}${API_ENDPOINTS.PLANNER.MEDIA(id)}`
}


// ---- News page
export async function getNewsTopics(): Promise<NewsTopics> {
  const res = await axiosAuth.get(API_ENDPOINTS.NEWS.GET_TOPICS)
  return res.data
}

export async function getNews(topic: string, scope: NewsScope): Promise<NewsList> {
  const res = await axiosAuth.get(API_ENDPOINTS.NEWS.GET_NEWS, { params: { topic, scope } })
  return res.data
}
