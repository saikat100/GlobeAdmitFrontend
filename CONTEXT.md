# GlobeAdmitFrontend — Context

Web app for **GlobeAdmit**, a multi-vendor service marketplace. Students and guardians (USER) browse and book services from verified agencies (AGENCY); admins (ADMIN) run the platform. This repo is the React SPA; it talks to `GlobeAdmitBackend` over REST.

Sibling repos (each has its own git):

| Folder | What | Remote |
|---|---|---|
| `GlobeAdmitFrontend` (this) | React + Vite web app | `saikat100/GlobeAdmitFrontend` |
| `GlobeAdmitBackend` | Express + Prisma + MySQL API | `saikat100/GlobeAdmitBackend` |
| `GlobeAdmitMobileApp` | React Native app | — |

## Business

**GlobeAdmit** is a multi-vendor marketplace for **students going abroad to study**. Students and guardians (USER) book services from verified agencies (AGENCY); admins (ADMIN) run the platform. Domain: globeadmit.

Service categories (seeded in `GlobeAdmitBackend/prisma/seed.ts`):

1. Visa Processing
2. University Application
3. Legal Support
4. Document Translation
5. Immigration Consultation
6. Health Insurance

Sister business: **Dayfuna** (stays & travel). It is a separate product with its own apps, databases, repos and deployments; none of its vocabulary belongs in GlobeAdmit.

## Stack

React 19, Vite 8, TypeScript 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7 (`createBrowserRouter`), React Hook Form + Zod, Axios, Recharts, Lucide icons, `clsx` + `tailwind-merge` + `class-variance-authority`, Radix Avatar. shadcn config exists (`components.json`, style `default`, base color slate) but the `ui/` components are hand-written.

Path alias: `@/` → `src/`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server on `http://localhost:5174` (proxies `/api` → `http://localhost:8001`) |
| `npm run build` | Production build (`vite build` only; run `npx tsc --noEmit` separately for a type check) |
| `npm run preview` | Preview the build |
| `npm run lint` | ESLint |

Note: `eslint.config.js` only lints `**/*.{js,jsx}`, so the `.ts/.tsx` source is effectively not linted. No tests.

## Environment

Create `.env` (not committed; use `.env.production` for builds):

```
VITE_API_URL=http://localhost:8001/api/v1
VITE_APP_NAME=GlobeAdmit
```

`src/api/client.ts` reads `import.meta.env.VITE_API_URL` as the Axios `baseURL`.

## Layout

```
src/
  main.tsx               # AuthProvider + RouterProvider
  index.css              # Tailwind v4 entry + theme
  api/                   # one module per backend resource (see below) + client.ts
  components/
    ui/                  # Avatar, Badge, Button, Card, EmptyState, Input, Modal, Pagination, Skeleton, Textarea (import each file directly; no index.ts)
    common/              # Navbar, Footer, Sidebar, ConfirmDialog, LoadingPage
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
- API modules in `src/api/`: `admin`, `agency`, `auth`, `blog`, `booking`, `category`, `chat`, `document`, `service`. There are no dedicated `payment`, `review`, `notification` or `upload` modules even though the backend has those endpoints (the mobile app has them).

## Backend contract

Base `/api/v1`. Responses are `{ success, data, message }` style with pagination for lists. See `GlobeAdmitBackend/CONTEXT.md` for endpoints and the data model.

## Deployment

**Check `.github/workflows/deploy.yml` before pushing to `main`.** It was copied from the Dayfuna project (its job is still named "Deploy Backend") and SSHes to a host running `/root/deploy-frontend.sh`; confirm the secrets and server point at GlobeAdmit.

## Gotchas

- `types/index.ts` enums are wider than the backend's Prisma enums (`REJECTED`, `PAID`, `MOBILE_BANKING`, `PARTIALLY_REFUNDED`, `STARTING_FROM`, `PER_PERSON`, `NEGOTIABLE`); the backend will not accept those.
- A failed login must not trigger the interceptor's hard reload (previous bug fix; `/auth/login` is excluded from refresh handling).
- Git identity for commits/pushes is `saikat100` — no Claude attribution.

## Brand & copy guide

**What GlobeAdmit is.** A marketplace for students going abroad to study: students and guardians book services from verified agencies (education consultancies, visa and immigration firms, law chambers, certified translation bureaus, insurance brokers). Admins run the platform.

- Tagline and hero heading: **Every step of studying abroad. One place.**
- Settings default tagline: "Everything you need to study abroad, in one place"
- Meta description: "Book verified agencies for student visas, university applications, legal support, document translation, immigration advice and health insurance — all in one place."
- Tone: plain, calm, reassuring and specific; students are anxious and deadline-driven. Sentence case for UI text. Buttons name their action ("Find a service", "Upload document"). Errors name the problem and the recovery. Markets: Bangladeshi students (BDT) heading to the UK, Canada, Australia, USA, Germany, Malaysia, Japan and similar.

| Use this | Never use that |
|---|---|
| service | listing, product, package |
| agency | host, vendor, provider |
| student (or guardian) | client, guest, customer |
| booking | reservation, stay, trip |
| documents, status | attachments, "stage" invented in copy |

Never use Dayfuna vocabulary (apartment, house rental, hotel, stay, trip, travel package, host, guest, check-in/check-out, per night). Navigation says "Services" and "Agencies". Route paths and API/type names (`USER`, `AGENCY`, `/agency/clients`) stay as they are.

Categories (exactly six): Visa Processing, University Application, Legal Support, Document Translation, Immigration Consultation, Health Insurance.

Roles in UI labels: `USER` = Student/Guardian, `AGENCY` = Agency, `ADMIN` = Admin.

Features that exist: browse and search services and agencies, book a service, upload documents per booking, chat per booking, booking status stages, reviews with agency replies, notifications, blog, admin management. Features that do NOT exist: an online payment gateway (payment status is only recorded on a booking), guaranteed visa or admission outcomes, scholarships or loans, instant refunds, 24/7 live chat. Never write invented statistics, testimonials or awards.

Where copy lives: `index.html` (title, meta, og tags), `src/pages/public/Home.tsx` (hero, process), `src/pages/public/info/*` (About, Contact, FAQ, Privacy, Terms, Careers), `src/layouts/AuthLayout.tsx` and `src/pages/auth/*` (auth copy, account types), `src/components/common/Footer.tsx`, `src/pages/admin/Settings.tsx` (default tagline), empty states in `src/pages/{user,agency,admin}/*`. Brand colours and layout rules are in `DESIGN.md`; product context in `PRODUCT.md`.

## Dead-code policy

Check with `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` and `npx -y knip`, then confirm each finding with grep (lazy imports, Tailwind class names; legacy `indigo-*`/`purple-*` classes are intentionally remapped to cobalt/orange and must stay) before deleting. Unused CSS classes were checked by grepping `src/index.css` selectors against `src/` and `index.html`.
