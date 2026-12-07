# AVAIBE LinkedIn app: frontend

The screens of the AVAIBE LinkedIn app (React 19, Vite, TypeScript, Tailwind v4, shadcn/ui on Base UI, React Query).
The API is the separate **avaibe-linkedin-backend** repository (Django).

**Before changing anything, read [CLAUDE.md](CLAUDE.md): the rules, including the design bar.**

## Run locally

The app always uses the real backend and database, and everyone signs in with a real account. On the laptop, run
`start-dev.ps1` from the folder above (API on 8002, this app on **http://localhost:5175**), or by hand:

```powershell
npm install
$env:API_TARGET = 'http://127.0.0.1:8002'; $env:VITE_COPY_LABEL = 'Test2'
npm run dev -- --port 5175 --strictPort      # forwards /api to the backend
```

## How the code is organised

```
src/
  lib/axios.ts           axios instance: cookies, CSRF header, refresh on 401, readable errors
  lib/api-config.ts      API_ENDPOINTS: every backend address (nothing else writes an /api path)
  lib/api.ts             one async function per endpoint (getPosts, createLead, plannedPostAction…)
  lib/<topic>.ts         logic with no React: dates, stats, format, linkedin, password, publishing, tz…
  types/api.ts           what the API sends and receives
  providers/             queryClient and AppProvider (React Query, theme, auth, account)
  context/               app-wide state: auth, account (current page), theme, time zone
  hooks/                 hooks shared by several pages (period totals, suggestion items)
  routes/                every address; pages load on demand
  components/ui/         shadcn/ui building blocks (as generated)
  components/layout/     sidebar, top bar, page frame, LinkedIn auto-sync when the app opens
  components/company/    adding a company or a LinkedIn page, pending invitations
  components/*.tsx       shared components: DatePicker, CountryPicker, SearchSelect, FormField, Segmented, MetricsChart,
                         FeedPreview, PasswordInput, LinkedInPageInput, ImportPlanDialog… and common.tsx
                         (PageHeader, Section, EmptyState, SimpleSelect and other small pieces)
  pages/<page>/          one folder per page:
    <Name>Page.tsx         the page
    components/            its parts (used by this page only)
    queries/index.ts       its React Query hooks: useGetX (reads), useCreateX / useSaveX / useDeleteX (writes)
    constants/ utils/ hooks/ context/ types.ts   when the page needs them
```

The flow is always: component → `pages/<page>/queries` hook → `lib/api.ts` function → `lib/axios.ts`. Components
never call `lib/api` or `useQuery`/`useMutation` themselves. A hook used by several pages lives with the page that
owns the data (posts and numbers in `pages/data/queries`, the publishing queue in `pages/publishing/queries`, sign-in
in `pages/auth/queries`…) and other pages import it from there. A page never imports another page's `components/`,
`constants/` or `utils/`: anything shared moves to `components/` or `lib/`.

**Names:** component files are PascalCase and named after their main export (`DatePicker.tsx`); other modules are
kebab-case (`api-config.ts`, `suggestion-items.ts`); hooks are `useX`.

When an endpoint changes, update `src/lib/api-config.ts`, `src/lib/api.ts` and `src/types/api.ts` together, and
delete what is no longer called.

## Checks

```powershell
npm run check          # tsc -b, oxlint, knip (unused files, exports, types and dependencies)
npm run build          # production build into dist/
```

CI (`.github/workflows/ci.yml`) runs both on every pull request and push to main. Knip fails on anything unused: delete
it rather than ignoring it.

## Host on Vercel

1. vercel.com → **Add New → Project** → choose this repository (framework: Vite, detected). No environment variables.
2. `vercel.json` forwards `/api/...` to the backend on Render. If the Render service has another address, change it
   there, commit and push.

Hosting steps for the backend, database and email are in the backend repository's `DEPLOY.md`.
