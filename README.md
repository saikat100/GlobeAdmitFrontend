# GlobeAdmit

A full-stack multi-vendor marketplace for students studying abroad, connecting students and guardians with verified agencies for visa processing, university applications, legal support, document translation, immigration consultation and health insurance.

This repository is the **frontend** only. The API lives in a separate repository: [saikat100/GlobeAdmitBackend](https://github.com/saikat100/GlobeAdmitBackend).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript 6 |
| Styling | Tailwind CSS v4, Lucide Icons |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Routing | React Router v7 |

---

## Project Structure

```
GlobeAdmitFrontend/
├── src/
│   ├── api/                # Axios API clients
│   ├── components/         # Reusable UI components
│   │   ├── agency/
│   │   ├── booking/
│   │   ├── charts/
│   │   ├── common/         # Navbar, Footer, Sidebar
│   │   ├── dashboard/
│   │   ├── service/
│   │   └── ui/             # Base components (Button, Modal, Input…)
│   ├── context/            # Auth context
│   ├── hooks/              # Custom hooks (useApi…)
│   ├── layouts/            # Public, Auth, Agency, Admin, User layouts
│   ├── pages/              # Route-level pages
│   │   ├── admin/
│   │   ├── agency/
│   │   ├── auth/
│   │   ├── public/
│   │   └── user/
│   ├── routes/             # Route definitions & guards
│   └── types/              # Shared TypeScript types
└── public/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- The [GlobeAdmitBackend](https://github.com/saikat100/GlobeAdmitBackend) backend running (locally or remotely)

### Setup

```bash
git clone https://github.com/saikat100/GlobeAdmitFrontend.git
cd GlobeAdmitFrontend
npm install
```

Create a `.env` pointing at your backend:

```env
VITE_API_URL=http://localhost:8001/api/v1
```

For production builds, Vite automatically picks up `.env.production` instead — set `VITE_API_URL` there to the deployed API's URL.

```bash
# Start development server (http://localhost:5174)
npm run dev

# Build for production (uses .env.production; run `npx tsc --noEmit` for a type check)
npm run build

# Preview production build
npm run preview
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build (`vite build`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which SSHes into the production host and runs `/root/deploy-frontend.sh`. Configure these repository secrets under **Settings → Secrets and variables → Actions**:

- `SSH_HOST`
- `SSH_USER`
- `SSH_PRIVATE_KEY`

---

## User Roles

| Role | Access |
|---|---|
| `USER` | Browse services, make bookings, manage profile & documents |
| `AGENCY` | Manage services, view bookings & students, dashboard analytics |
| `ADMIN` | Full platform control — users, agencies, services, banners, blogs |

---

## Features

- **Public** — Browse services by category, search & filter, view agency profiles, read blogs
- **Booking** — Book services, upload documents, track booking status
- **Agency Dashboard** — Service management, booking pipeline, student list, reviews, earnings
- **Admin Panel** — User & agency management, service approval, banner control, blog CMS, analytics
- **Auth** — JWT-based login with refresh tokens, role-based route guards, email-based forgot/reset password

---

## License

Private — all rights reserved.
