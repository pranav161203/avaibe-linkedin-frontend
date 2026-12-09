# Rules for working on this frontend

Read this first, every time. The layout and the data flow are in [README.md](README.md); keep to them. The backend's
rules are in the backend repository's `CLAUDE.md`.

## Where code goes

- Data flow: component → `pages/<page>/queries` hook → `lib/api.ts` → `lib/axios.ts`. No `useQuery`/`useMutation` or
  `lib/api` calls inside components. Every API path lives in `lib/api-config.ts`.
- A page uses only its own `components/`, `constants/`, `utils/`. Anything two pages need moves to `components/`
  (UI) or `lib/` (logic), never imported sideways from another page.
- One component for each job: `DatePicker` / `DateTimeFields` / `DateTimePicker` (all in `components/DatePicker.tsx`),
  `CountryPicker` (also the dialling code), `SearchSelect` (long or multi-choice lists: time zones, currencies, target countries and industries), `FormField` (`Field`, `FormError`), `Segmented`, `SimpleSelect`,
  `LinkedInPageInput`, `PasswordInput` + `PasswordChecklist`. Search before writing a new helper; merge duplicates.
- Names: component files PascalCase after their main export; other modules kebab-case; hooks `useX`.
- No fixed market: never write a country, time zone, currency or customer name into a screen. Use `useMarket()` or
  `lib/market.ts` (`place()`, `deciders()`); times use the company zone (`useTz`). `npm run check` enforces it.

## Design bar (the product owner checks this)

- No native browser controls: no `<select>`, `<option>`, `<datalist>`, `type="date"`, `type="time"` or
  `datetime-local`. Use the components above.
- Minimal, professional wording. Messages appear under a field only when something is wrong. No filler text, no
  "local mode" or developer wording on screens.
- No filler pages or tabs: a page must do real work.
- Check every change in the browser at desktop and narrow widths (click through it, take a screenshot) before
  calling it done, and fix the same kind of problem everywhere it occurs, not only where it was reported.

## Decisions that are not yours to change

Ask the product owner first:

- **Company pages only.** No founder or personal profile screens, labels or branches (`Account.kind` is `'company'`).
- **Two roles:** Owner (`superadmin`) and Admin.
- **Posting: company pages only** (text, image, link, poll): Post now (since 2026-12-08), or by itself at the
  planned time when approved that way (since 2026-12-09). Carousels and videos: post by hand → Mark as posted.
- **No sample-data, demo sign-in or local mode.**

## No dead code, no leftovers

- `npm run check` runs knip: unused files, exports, types and dependencies fail CI. Delete them in the same change
  that makes them unused; when an endpoint goes, remove its function, path and types too.
- Docs change with the code: update README.md when the layout or a rule changes.

## Before saying it's done

```powershell
npm run check
npm run build
```

Then open the app, click through what changed, and look at it. Commit and push only when asked: pushing redeploys the
live site (Vercel).
