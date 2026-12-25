# Sales and Communication — Business Website & Management Portal

A full-stack, responsive business website, customer booking portal, and admin management dashboard built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Drizzle ORM**, and **PostgreSQL**.

## Quick Start (Runs 100% Locally on Your Computer)

No Docker, no Supabase account, and no cloud setup required to run locally.

1. **Install dependencies** (already done if cloned into this workspace):
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
3. **Open in your browser:**
   - Website: `http://localhost:3000`
   - Sign In: `http://localhost:3000/login`

### Local Demo Accounts (Seeded Automatically on First Run)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@salesandcommunication.local` | `Admin123!` |
| **Customer** | `priya@northstarlogistics.local` | `Customer123!` |

> Change these default passwords right away in your Profile page or before putting the site online.

---

## How Database Storage Works

This project uses **dual-mode real PostgreSQL**:

1. **Local Embedded PostgreSQL (Default — zero install, works offline):**
   - When `DATABASE_URL` is empty, the app automatically runs real PostgreSQL via `@electric-sql/pglite` and saves all data directly on your computer inside `./data/postgres/`.
   - Tables and sample data are created automatically on first launch.

2. **Standalone PostgreSQL Server (Windows) or Cloud (Supabase / Neon):**
   - Copy `.env.example` to `.env.local`.
   - Set `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE`.
   - Run the schema in `supabase/migrations/0001_init.sql` (or `npm run db:push`) and optionally `npm run db:seed`.
   - No code changes are required.

---

## Key Features & Routes

### Public Website
- `/` — Homepage (hero, impact snapshot, featured services, process, testimonials, FAQs)
- `/about` — About Us (mission, approach, core values, leadership team)
- `/services` & `/services/[slug]` — Dynamic service catalog with deliverables and pricing
- `/contact` — Inquiry form saved directly to PostgreSQL
- `/privacy` & `/terms` — Legal pages

### Authentication
- `/register` — Customer registration (forces `customer` role server-side)
- `/login` — Role-aware login (redirects admins to `/admin` and customers to `/portal`)
- `/forgot-password` & `/reset-password` — Token-based recovery (dev link shown locally when no email key is set)

### Customer Portal (`/portal`)
- `/portal` — Dashboard overview & next upcoming appointment
- `/portal/appointments/new` — Step-by-step booking wizard with live availability & double-booking protection
- `/portal/appointments` — View, filter, and cancel upcoming bookings
- `/portal/profile` — Update contact info & password

### Admin Dashboard (`/admin`)
- `/admin` — KPI cards, appointments chart, recent inquiries, upcoming schedule
- `/admin/customers` & `/admin/customers/[id]` — Search, filter, create, edit, delete, internal notes, booking history, CSV export
- `/admin/appointments` — Approve/complete/cancel/no-show, delete, create bookings for customers
- `/admin/services` — Add, enable/disable, or delete services
- `/admin/availability` — Weekly open hours & blackout dates/holidays
- `/admin/inquiries` — Contact form submissions inbox & status tracker
- `/admin/settings` — Business contact details and booking policy rules

---

## Project Structure

```text
src/
├── app/
│   ├── (marketing)/     # Public website pages
│   ├── (auth)/          # Login, register, password recovery
│   ├── (portal)/        # Protected customer portal
│   ├── (admin)/         # Admin-only management dashboard
│   └── api/             # Authenticated Node.js Route Handlers
├── components/          # Reusable UI, marketing, booking, portal, admin components
├── lib/                 # Site config, Zod validation schemas, formatting utilities
└── server/              # Backend-only layer: db, auth, services (email, audit, booking)
supabase/migrations/     # Standalone PostgreSQL / Supabase SQL migration
tests/                   # Automated unit tests for slot availability logic
```

---

## Moving Live When You're Ready

1. Create a free cloud PostgreSQL database on **Supabase** or **Neon**.
2. Paste `supabase/migrations/0001_init.sql` into the SQL Editor (or run `npm run db:push` with the cloud `DATABASE_URL`).
3. Push this repo to a private **GitHub** repository (`.env.local` and `data/` are gitignored automatically).
4. Deploy on **Vercel** with `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, and optional `RESEND_API_KEY`.
5. Connect your custom domain (HTTPS is automatic).

## Useful Commands

```bash
npm run dev        # Start local dev server
npm run typecheck  # Check TypeScript types
npm run test       # Run unit tests
npm run build      # Create production build
npm run start      # Run production server locally
npm run db:seed    # Initialize & seed database
```
