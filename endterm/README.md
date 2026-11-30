# CollabHub — React frontend

CollabHub is a marketplace where small and medium businesses in Kazakhstan find bloggers for
advertising. A business publishes a **campaign**, bloggers send **applications** with their price,
an accepted application becomes a **contract**, the blogger submits **posts**, the business
approves them, the contract is completed and both sides leave **reviews**.

This repository folder is the React end-term project. It works with the team's Django REST API
(`CollabHub` repository, branch `endterm`).

- **Primary entity (Items):** campaigns: list, details, create / edit / delete for businesses.
- **Secondary entity (full CRUD):** applications (collaborations): create from a campaign page,
  list, edit price and message, withdraw, delete; the business accepts or rejects.
- **Custom business operation:** the contract workflow
  `draft → agreed → in progress → posts approved → completed → reviews` (plus cancel with a reason,
  and editing contract lines with automatic recalculation of the total).

## Stack

React 19, React Router 7, Redux Toolkit, Vite 7, plain CSS (light and dark theme), a hand-written
Service Worker (PWA). No UI kit.

## Run locally

1. Start the backend (in the `CollabHub` folder):

   ```bash
   python -m venv .venv && .venv/Scripts/activate
   pip install -r requirements.txt
   cp .env.example .env          # COLLAB_FAKE_REDIS=True, COLLAB_EXPOSE_OTP=True for a demo
   python manage.py migrate
   python manage.py seed_demo
   python manage.py runserver
   ```

2. Start the frontend (this folder):

   ```bash
   npm install
   cp .env.example .env.local     # VITE_API_URL=http://127.0.0.1:8000
   npm run dev                    # http://localhost:5173
   ```

3. Production build and PWA check: `npm run build && npm run preview` (the Service Worker is
   registered only in the production build).

Demo accounts (password `Demo1234!`): `business@collabhub.kz` and `blogger@collabhub.kz`.
The login page has buttons that fill them in.

### Environment variables

| Name | Meaning |
| --- | --- |
| `VITE_API_URL` | Address of the Django API, without a slash at the end |

## Deploy

- **Frontend:** Vercel. Import the folder, set `VITE_API_URL` to the API address. `vercel.json`
  sends every route to `index.html` and disables caching of `sw.js`.
- **Backend:** Render (`render.yaml` in the backend repo) and a free PostgreSQL database. Set
  `COLLAB_CORS_ORIGINS` to the Vercel address.

## Pages and routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home: hero, niches, newest campaigns | everyone |
| `/about` | About | everyone (lazy) |
| `/login`, `/signup` | Login, sign up with email code | guests only (lazy) |
| `/campaigns` | Items list: search, filters, sort, pagination | everyone |
| `/campaigns/:id` | Item details: apply, save, owner tools and analytics | everyone (lazy) |
| `/dashboard` | Dashboard: stats and breakdowns | logged in (lazy) |
| `/applications` | Secondary entity management | logged in (lazy) |
| `/contracts`, `/contracts/:id` | Contracts and the workflow | logged in (lazy) |
| `/my-campaigns`, `/my-campaigns/new`, `/my-campaigns/:id/edit` | Business campaigns, create and edit | business only (lazy) |
| `/profile` | Account and company / blogger profile | logged in (lazy) |
| `/saved` | Favorites with notes (guest: device, user: server) | everyone (lazy) |
| `/offline` | Offline page | everyone (lazy) |
| `*` | 404 | everyone |

`RootLayout` is the shared layout (nav bar, offline and update banners, footer, toasts, Suspense).
`ProtectedRoute` and `GuestOnlyRoute` are layout routes. 13 pages are loaded with `React.lazy`.

## How the requirements are covered

**Architecture.** Pages only render. Requests live in `src/services/*` (one file per backend
app), the HTTP client is in `src/api/client.js`, and logic lives in hooks. Device storage is used
only through `src/services/storage.js`; no component touches `localStorage`.

**Search, filters, sort, pagination** (`useCampaignFilters`, `CampaignsList`):
- everything runs on the server: `search`, `platform`, `niche`, `city`, `budget_min`, `budget_max`,
  `start_from`, `end_to` (8 filters), `status` on "My campaigns", plus 7 sort options and page size
  6 / 12 / 24 / 48;
- all of it is kept in the URL, so refresh, back / forward and shared links keep the same list;
- typing in search is debounced (450 ms), so 5 key presses send 1 request;
- `useFetch` cancels the previous request with `AbortController` and ignores late answers by a
  request id, so an old answer never replaces a newer one;
- answers are cached by key (`queryCache`), so the same request is not sent twice, and
  `invalidate()` reloads lists after changes.

**Auth.**
- JWT login, sign-up and email confirmation code. In demo mode the server returns the code
  because there is no mail server.
- Sign-up checks the email format, password confirmation and password rules (8+ characters, a
  number, a special character), and shows the rules live.
- The session survives a refresh: tokens are stored, `initAuth` checks them, and a 401 triggers
  one shared refresh before the request is retried.
- Logout puts the refresh token on the server blacklist and clears the API caches.
- Login and sign-up have loading and error states.

**Personalized data.**
- Saved campaigns: a guest's list stays on the device. After login it is merged into the
  account, and logged-in users' lists are stored on the server.
- Notes on saved campaigns can be edited.
- The profile page edits the account name and the company or blogger profile.

**State.** Redux Toolkit holds:
- `auth`, with thunks and listener middleware that loads saved ids after login;
- `saved`, the favorites;
- `ui`, the toasts.

Custom hooks: `useDebouncedValue`, `useFetch`, `useCampaignFilters`, `useApplications`,
`useContractWorkflow`, `useDashboard`, `useSavedCampaigns`, `useAuth`, `useOnlineStatus`,
`useSwUpdate`, `useMeta`, `usePageTitle`, `useToast`.

**PWA** (`public/sw.js`, `public/manifest.json`):
- installable manifest with icons, including a maskable icon;
- the app shell and every built file are precached (the list is written by `vite.config.js`);
- pages use network-first, falling back to the cached shell and then `offline.html`;
- API GET requests use network-first with a saved copy per user, and the page says when it shows a
  saved copy;
- images use cache-first;
- an online / offline indicator in the nav bar, an offline banner, and a "new version" banner.

**UI.**
- Responsive from 360 px to desktop, with a mobile menu.
- Loading skeletons and spinners, empty states, error states with retry.
- Accessible dialogs, labels and `aria` attributes on forms, a skip link, and a dark theme.

**Dashboard.**
- Six stat cards. Business: active campaigns, waiting applications, contracts, spent, views,
  answer rate. Blogger: applications, acceptance rate, contracts, earned, views, rating.
- Breakdowns: applications by status, campaigns by status, market campaigns by platform, market
  budget by niche.
- Every bar and most cards link to the filtered list.

## API used

Base: `VITE_API_URL`, header `Authorization: JWT <access>`. Lists answer
`{count, page, page_size, total_pages, next, previous, results}`.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/users/v1/auth/register`, `verify-email`, `resend-code`, `login`, `logout`; `GET/PATCH auth/me`; `POST /api/token/refresh/` |
| Profiles | `GET/POST/PATCH /api/users/v1/business-profiles[/me]`, `blogger-profiles[/me]`, `PUT blogger-profiles/<id>/niches` |
| Campaigns | `GET /api/campaigns/v1/campaigns` (filters), `GET <id>`, `POST`, `PATCH`, `DELETE`, `POST <id>/activate`, `close`, `GET my`, `<id>/stats`, `<id>/analytics`, `<id>/recommended-bloggers`, `dashboard`, `meta` |
| Saved | `GET/POST /api/campaigns/v1/saved`, `PATCH/DELETE saved/<id>`, `GET saved/ids` |
| Applications | `POST /api/collaborations/v1/collaborations`, `GET my`, `incoming`, `incoming-count`, `PATCH/DELETE <id>`, `POST <id>/accept`, `reject`, `withdraw` |
| Contracts | `GET /api/contracts/v1/contracts[/<id>]`, `POST <id>/agree`, `start`, `complete`, `cancel`; `POST/DELETE items` |
| Posts & reviews | `GET/POST /api/deliverables/v1/deliverables`, `POST <id>/approve`, `request-changes`, `GET analytics/contracts/<id>`, `POST reviews` |

## Project structure

```
src/
  api/client.js            fetch wrapper: JWT, refresh, errors, offline flag
  app/store.js             Redux store + listener middleware
  features/                auth, saved, ui slices
  services/                one module per API area + storage, queryCache, swService
  hooks/                   custom hooks (logic of the pages)
  components/ui/           Loader, ErrorState, EmptyState, Pagination, Modal, StatCard, BarList…
  components/layout/       NavBar, RootLayout, ProtectedRoute
  components/campaigns/    CampaignCard, CampaignFilters, CampaignForm, SaveButton
  pages/                   one file per page
  styles/index.css
public/  sw.js, manifest.json, offline.html, icons/
```
