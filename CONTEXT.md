# DayfunaFrontend — Context

Web app for **Dayfuna**, a multi-vendor service marketplace. Clients (USER) browse and book services from verified agencies (AGENCY); admins (ADMIN) run the platform. This repo is the React SPA; it talks to `DayfunaBackend` over REST.

Sibling repos (each has its own git):

| Folder | What | Remote |
|---|---|---|
| `DayfunaFrontend` (this) | React + Vite web app | `saikat100/Dayfuna-new` |
| `DayfunaBackend` | Express + Prisma + MySQL API | `saikat100/DayfunaAPI` |
| `DayfunaMobileApp` | React Native app | — |

## Stack

React 19, Vite 8, TypeScript 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7 (`createBrowserRouter`), React Hook Form + Zod, Axios, Recharts, Lucide icons, `clsx` + `tailwind-merge` + `class-variance-authority`, Radix Avatar. shadcn config exists (`components.json`, style `default`, base color slate) but the `ui/` components are hand-written.

Path alias: `@/` → `src/`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server on `http://localhost:5173` (proxies `/api` → `http://localhost:8000`) |
| `npm run build` | Production build (`vite build`; README says "TypeScript check", the script is only `vite build`) |
| `npm run preview` | Preview the build |
| `npm run lint` | ESLint |

Note: `eslint.config.js` only lints `**/*.{js,jsx}`, so the `.ts/.tsx` source is effectively not linted. No tests.

## Environment

Create `.env` (not committed; use `.env.production` for builds):

```
VITE_API_URL=http://localhost:8000/api/v1
VITE_APP_NAME=Dayfuna
```

`src/api/client.ts` reads `import.meta.env.VITE_API_URL` as the Axios `baseURL`.

## Layout

```
src/
  main.tsx               # AuthProvider + RouterProvider
  index.css              # Tailwind v4 entry + theme
  api/                   # one module per backend resource (see below) + client.ts
  components/
    ui/                  # Avatar, Badge, Button, Card, EmptyState, Input, Modal, Pagination, Skeleton, Textarea (+ index.ts)
    common/              # Navbar, Footer, Sidebar, ConfirmDialog, ErrorBoundary, LoadingPage
    dashboard/           # StatsCard, StatusBadge
    charts/              # AreaChart, BookingStatusChart, RevenueChart (Recharts)
    service/             # ServiceCard, CategoryCard, ServiceFilter
    agency/ booking/ admin/   # AgencyCard, BookingCard, PageHeader
  context/AuthContext.tsx
  hooks/                 # useApi, useBooking, useDebounce, usePagination
  layouts/               # Public, Auth, User, Agency, Admin
  lib/utils.ts           # cn() etc.
  pages/{public,auth,user,agency,admin}/
  routes/                # index.tsx (route table), ProtectedRoute, RoleRoute
  types/index.ts         # shared TS types mirroring API shapes
```

## Routing (all pages lazy-loaded)

| Group | Layout | Guard | Routes |
|---|---|---|---|
| Public | PublicLayout | none | `/`, `/services`, `/services/:slug`, `/agencies`, `/agencies/:slug`, `/blog`, `/blog/:slug` |
| Auth | AuthLayout | none | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| User | UserLayout | `ProtectedRoute` + `RoleRoute(['USER'])` | `/dashboard`, `/dashboard/bookings`, `/dashboard/bookings/:id`, `/dashboard/documents`, `/dashboard/messages`, `/dashboard/profile` |
| Agency | AgencyLayout | `RoleRoute(['AGENCY'])` | `/agency`, `/agency/services`, `/agency/services/new`, `/agency/services/:id/edit`, `/agency/bookings`, `/agency/bookings/:id`, `/agency/clients`, `/agency/reviews`, `/agency/profile` |
| Admin | AdminLayout | `RoleRoute(['ADMIN'])` | `/admin`, `/admin/users`, `/admin/agencies`, `/admin/bookings`, `/admin/services`, `/admin/blogs`, `/admin/banners`, `/admin/settings` |
| Fallback | — | — | `*` → `/` |

## Auth & API client

- `AuthContext` exposes `user`, `isAuthenticated`, `isLoading`, `login`, `logout`, `register(name, email, password, role?, agencyName?)`, `updateUser`. On mount it calls `getMe()` if an access token exists.
- Tokens live in `localStorage` under `accessToken` / `refreshToken` (keys must match between `AuthContext.tsx` and `api/client.ts`).
- `api/client.ts`: Axios instance, request interceptor adds `Authorization: Bearer`, response interceptor refreshes on 401/403 (queues concurrent requests), and on refresh failure clears tokens and hard-redirects to `/login`. Errors are normalised to `{ message, status, errors? }`.
- API modules in `src/api/`: `admin`, `agency`, `auth`, `blog`, `booking`, `category`, `chat`, `notification`, `service`, `user`. There are no dedicated `payment`, `review`, `document` or `upload` modules even though the backend has those endpoints (the mobile app has them).

## Backend contract

Base `/api/v1`. Responses are `{ success, data, message }` style with pagination for lists. See `DayfunaBackend/CONTEXT.md` for endpoints and the data model.

## Deployment

Push to `main` → `.github/workflows/deploy.yml` SSHes to the host and runs `/root/deploy-frontend.sh`. Secrets: `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`.

**Local state to know:** after the folder restructure, `.github/workflows/deploy.yml`, `.claude/skills/frontend-design/*` and the remote `.gitignore` exist on `origin/main` but are missing/different in the working tree (`git reset origin/main` showed them as deleted/modified). Restore with `git checkout -- .github .claude .gitignore` before committing, otherwise pushing would delete the deploy workflow.

## Gotchas

- `types/index.ts` enums are wider than the backend's Prisma enums (`REJECTED`, `PAID`, `MOBILE_BANKING`, `PARTIALLY_REFUNDED`, `STARTING_FROM`, `PER_PERSON`, `NEGOTIABLE`); the backend will not accept those.
- A failed login must not trigger the interceptor's hard reload (previous bug fix; `/auth/login` is excluded from refresh handling).
- Git identity for commits/pushes is `saikat100` — no Claude attribution.
