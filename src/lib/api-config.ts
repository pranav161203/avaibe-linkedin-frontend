const API_ENDPOINTS = {
  AUTH: {
    GET_ME: '/auth/me',
    POST_LOGIN: '/auth/login',
    POST_REFRESH: '/auth/refresh',
    POST_LOGOUT: '/auth/logout',
    POST_PASSWORD: '/auth/password',
    POST_DELETE_ACCOUNT: '/auth/account/delete',
    GET_SESSIONS: '/auth/sessions',
    DELETE_SESSION: (id: string) => `/auth/sessions/${id}`,
    POST_SIGN_OUT_OTHERS: '/auth/sessions/sign-out-others',
    GET_INVITATION: '/auth/invitation',
    POST_SIGNUP: '/auth/signup',
    POST_REGISTER: '/auth/register',
    POST_REGISTER_CONFIRM: '/auth/register/confirm',
    POST_ACCEPT_INVITATION: (id: number) => `/auth/invitations/${id}/accept`,
    POST_RESET_REQUEST: '/auth/password-reset/request',
    GET_RESET_CHECK: '/auth/password-reset/check',
    POST_RESET: '/auth/password-reset',
    /** A full-page redirect, not an XHR call */
    MICROSOFT_URL: '/api/v1/auth/microsoft',
  },
  TEAM: {
    GET_TEAM: '/team',
    POST_MEMBER: '/team',
    DELETE_MEMBER: (id: number) => `/team/${id}`,
    POST_TRANSFER_OWNERSHIP: (id: number) => `/team/${id}/transfer-ownership`,
    INVITATION: (id: number) => `/team/invitations/${id}`,
    RENEW_INVITATION: (id: number) => `/team/invitations/${id}/renew`,
  },
  COMPANY: {
    /** The signed-in person's own company */
    MINE: '/company',
    /** The owner deletes the company and keeps their own account */
    DELETE: '/company/delete',
    /** The new company's first steps and which are done (Dashboard checklist) */
    SETUP: '/company/setup',
  },
  ACCOUNTS: {
    GET_ACCOUNTS: '/accounts',
    POST_ACCOUNT: '/accounts',
    /** One page: PUT changes its name and link, DELETE removes it with everything under it */
    ACCOUNT: (accountId: number) => `/accounts/${accountId}`,
    PAGE_AUDIENCE: (accountId: number) => `/accounts/${accountId}/page-audience`,
    TARGET_COUNTRIES: (accountId: number) => `/accounts/${accountId}/target-countries`,
    GET_PAGE_DAILY: (accountId: number) => `/accounts/${accountId}/page-daily`,
    DOC: (accountId: number, kind: string) => `/accounts/${accountId}/docs/${kind}`,
    /** The page's connection to LinkedIn's API: GET status, DELETE disconnects */
    LINKEDIN: (accountId: number) => `/accounts/${accountId}/linkedin`,
    LINKEDIN_CONNECT: (accountId: number) => `/accounts/${accountId}/linkedin/connect`,
    LINKEDIN_PAGE: (accountId: number) => `/accounts/${accountId}/linkedin/page`,
    LINKEDIN_SYNC: (accountId: number) => `/accounts/${accountId}/linkedin/sync`,
    /** The company's LinkedIn API calls (Settings → LinkedIn) */
    LINKEDIN_USAGE: '/linkedin/usage',
  },
  POSTS: {
    GET_POSTS: '/posts',
    POST_POST: '/posts',
    POST: (id: number) => `/posts/${id}`,
    SNAPSHOT: (postId: number, checkpoint: string) => `/posts/${postId}/snapshots/${checkpoint}`,
    PUT_AUDIENCE: (postId: number) => `/posts/${postId}/audience`,
  },
  ANALYTICS: {
    GET_OVERVIEW: '/analytics/overview',
    GET_SUGGESTIONS: '/analytics/suggestions',
    GET_DUE_SNAPSHOTS: '/analytics/due-snapshots',
    POST_SIMILAR_POSTS: '/analytics/similar-posts',
  },
  CALENDAR: {
    GET_CALENDAR: '/calendar',
    GET_CALENDAR_ITEMS: '/calendar/items',
  },
  LEADS: {
    GET_LEADS: '/leads',
    POST_LEAD: '/leads',
    LEAD: (id: number) => `/leads/${id}`,
    POST_REPLIED: (id: number) => `/leads/${id}/replied`,
  },
  SETTINGS: {
    GET_SETTINGS: '/settings',
    PUT_SECTION: (section: string) => `/settings/${section}`,
    POST_RESET: (section: string) => `/settings/${section}/reset`,
    GET_AI: '/settings/ai',
  },
  SUGGESTIONS: {
    DECISIONS: '/suggestions/decisions',
    /** Implemented and not-implemented suggestions, with before / after numbers */
    RECORDS: '/suggestions/records',
    /** The suggestions on the page now: the app moves the followed or resolved ones to Tracking */
    CHECK: '/suggestions/check',
    /** The team's verdict on one */
    RECORD: (id: number) => `/suggestions/records/${id}`,
  },
  AI: {
    IDEAS: '/ai/ideas',
    TRENDS: '/ai/trends',
    POST_ASSIST: '/ai/post-assist',
    POST_CHAT: '/ai/post-chat',
    COMPARE_POSTS: '/ai/compare-posts',
    RUN: (runId: number) => `/ai/runs/${runId}`,
  },
  KNOWLEDGE: {
    LIST: '/knowledge',
    ONE: (id: number) => `/knowledge/${id}`,
    SEARCH: '/knowledge/search',
  },
  PLANNER: {
    GET_PLANNED: '/planner',
    POST_PLANNED: '/planner',
    PLANNED: (id: number) => `/planner/${id}`,
    POST_ACTION: (id: number, action: string) => `/planner/${id}/${action}`,
    IMAGES: (id: number) => `/planner/${id}/images`,
    IMAGE: (id: number, imageId: string) => `/planner/${id}/images/${encodeURIComponent(imageId)}`,
    MEDIA: (id: number) => `/planner/${id}/media`,
    POST_MARK_POSTED: (id: number) => `/planner/${id}/mark-posted`,
    POST_IMPORT: '/planner/import',
    IMPORT_TEMPLATE: '/planner/import/template',
  },
  IMPORT: {
    POST_CSV: '/import/csv',
    CSV_TEMPLATE: '/import/template',
    POST_LINKEDIN_EXPORT: '/import/linkedin-export',
  },
  NEWS: {
    /** The topics, the company's market label and which sources are on */
    GET_TOPICS: '/news/topics',
    /** Articles for one topic (?topic=&scope=world|market) */
    GET_NEWS: '/news',
  },
} as const

export default API_ENDPOINTS
