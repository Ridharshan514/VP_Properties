# VP Properties — Real Estate Listings & Admin Platform

A full-stack real estate listings website and internal property management platform built for **VP Properties Pvt Ltd**, a real estate agency operating in the Colombo, Sri Lanka market.

**Live Production Site:** https://vpproperties.lk

> **Portfolio Repository Notice:** This repository is a sanitized public portfolio copy of the production platform. Live credentials, production project identifiers, third-party webhook URLs, analytics IDs, private business records, and raw SQL migration history have been excluded or parameterized via environment variables while preserving the actual application architecture and source code.

---

## Table of Contents

1. [Project Purpose & Problem Solved](#1-project-purpose--problem-solved)
2. [Key Features](#2-key-features)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Project Directory Structure](#5-project-directory-structure)
6. [Frontend Architecture](#6-frontend-architecture)
7. [Backend Architecture](#7-backend-architecture)
8. [Database Architecture](#8-database-architecture)
9. [Authentication & Role-Based Access](#9-authentication--role-based-access)
10. [API Integrations & External Services](#10-api-integrations--external-services)
11. [Environment Variables & Configuration](#11-environment-variables--configuration)
12. [Local Installation & Development](#12-local-installation--development)
13. [Build & Testing](#13-build--testing)
14. [Database Setup](#14-database-setup)
15. [Security Considerations](#15-security-considerations)
16. [Future Improvements](#16-future-improvements)

---

## 1. Project Purpose & Problem Solved

Before this platform was built, property inventory, buyer enquiries, and seller leads were tracked manually across spreadsheets and messaging apps. This application unifies the entire agency workflow into a single platform:

- A fast, SEO-optimized public catalogue where buyers and tenants can filter properties by location, price, bedrooms, type, and amenities.
- A self-service seller submission flow for property owners to list their properties with photos.
- An authenticated admin dashboard for managing listings, drag-and-drop photo galleries, enquiries, markdown blog articles, admin accounts, and audit trails.

---

## 2. Key Features

### Public Website
- **Property Catalogue (`src/pages/Properties.tsx`):** Filterable sale and rental listings with price range, bedrooms, bathrooms, location, property type, and amenity filters (`src/components/properties/AdvancedFilters.tsx`).
- **Property Detail View (`src/pages/PropertyDetail.tsx`):** Image gallery, specifications, LKR-formatted pricing, Schema.org JSON-LD structured data (`src/components/JsonLd.tsx`), WhatsApp CTA, and direct enquiry form.
- **Colombo Apartments Landing Page (`src/pages/ApartmentsForSaleColombo.tsx`):** Dedicated area-focused landing page with live inventory and lead capture form.
- **Seller Onboarding (`src/components/PropertySellerForm.tsx`):** Multi-step form for property owners to submit listings with photo uploads.
- **Markdown Blog (`src/pages/Blog.tsx`, `src/pages/BlogPost.tsx`):** Articles rendered with `react-markdown` and `remark-gfm`, with per-route SEO metadata via `src/components/PageMeta.tsx`.
- **Contact & Trust Pages:** Contact form (`src/pages/Contact.tsx`), Services, About, Privacy Policy, and Terms of Service.

### Admin Panel (`src/pages/admin/`)
- **Dashboard (`Dashboard.tsx`):** Listing, enquiry, and pipeline metrics visualized with Recharts.
- **Properties Management (`PropertiesList.tsx`, `PropertyForm.tsx`):** Create, edit, delete, toggle featured/sold/rented status, pick Sri Lankan locations and amenities, and reorder image galleries via drag-and-drop (`src/components/admin/ImagesManager.tsx` using `@dnd-kit`).
- **Enquiries Pipeline (`Enquiries.tsx`):** Review, filter, update lead status, and export enquiries.
- **Blog CMS (`BlogList.tsx`, `BlogForm.tsx`):** Markdown editor with image upload, draft/published states, SEO fields, and live preview.
- **Admin User Management (`Admins.tsx`):** Create and remove admin accounts and trigger password resets through a protected Edge Function.
- **Audit Logs & Settings (`AuditLogs.tsx`, `Settings.tsx`):** Searchable log of administrative actions and account password management.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5, Vite 5 (SWC), React Router 7 |
| **Styling & UI** | Tailwind CSS 3, `@tailwindcss/typography`, shadcn/ui on Radix UI (49 components), Framer Motion 11, Lucide Icons |
| **Data & Forms** | TanStack Query 5, `react-hook-form`, Zod, Recharts 3, `@dnd-kit`, `react-markdown` + `remark-gfm` |
| **Backend & Database** | Supabase (Managed PostgreSQL with Row Level Security, Auth, Storage, Deno Edge Functions) |
| **External Services** | Resend (transactional email notifications), optional Make.com / Google Apps Script lead webhooks |
| **Quality & Tooling** | ESLint 9, TypeScript ESLint 8, Bun Test (RLS policy integration tests) |

---

## 4. System Architecture

```mermaid
flowchart LR
    Visitor["Public Visitor"] --> SPA["React 18 SPA (Vite)"]
    Admin["Authenticated Admin"] --> SPA

    SPA -->|"Anon Key (RLS reads / form inserts)"| PG["Supabase Postgres (RLS)"]
    SPA -->|"JWT Session (RLS admin CRUD)"| PG
    SPA -->|"Image Uploads & Delivery"| Storage["Supabase Storage"]
    SPA -->|"Verified Notifications & Admin Ops"| Edge["Deno Edge Functions"]

    Edge -->|"Service Role Verification"| PG
    Edge -->|"Email Alerts"| Resend["Resend API"]
    SPA -.->|"Optional Fire-and-Forget"| Hooks["Lead Webhooks"]
```

For full details including the database ERD and RBAC sequence diagram, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 5. Project Directory Structure

```text
.
├── index.html                        # HTML shell, CSP & security meta tags, Open Graph tags
├── public/                           # Favicon, OG image, robots.txt, sitemap.xml
├── src/
│   ├── App.tsx                       # Route table, lazy-loaded admin routes, auth boundaries
│   ├── main.tsx                      # Application entry point
│   ├── contexts/AuthContext.tsx      # Session state & role resolution
│   ├── integrations/supabase/        # Supabase client & generated TypeScript DB types
│   ├── lib/                          # Admin route helpers, audit helper, formatting, locations
│   ├── hooks/                        # Responsive, scroll animation, sidebar, toast hooks
│   ├── components/
│   │   ├── ui/                       # 49 Radix/shadcn-ui primitives
│   │   ├── admin/                    # AdminLayout, AdminSidebar, ImagesManager, pickers
│   │   ├── motion/                   # Reusable Framer Motion animation primitives
│   │   ├── properties/               # AdvancedFilters, EnhancedPropertyCard
│   │   └── *.tsx                     # Navbar, Footer, PropertyCard, SellerForm, JsonLd, PageMeta
│   └── pages/
│       ├── *.tsx                     # Public pages (Index, Properties, PropertyDetail, Blog, Contact, etc.)
│       └── admin/                    # Dashboard, PropertiesList, PropertyForm, Enquiries, Blog, Admins, AuditLogs
├── supabase/
│   ├── config.toml                   # Supabase function configuration (placeholder project_id)
│   └── functions/                    # Deno Edge Functions (manage-admins, send-*-notification)
├── tests/
│   └── blog-public-access.test.ts    # RLS policy integration test
├── ARCHITECTURE.md                   # System diagrams, ERD, RBAC, and Edge Function flow
├── SECURITY.md                       # Security architecture & disclosure policy
├── CONTRIBUTING.md                   # Local development & code conventions
└── .env.example                      # Documented environment variable template
```

---

## 6. Frontend Architecture

- **Route-level code splitting:** All admin views in `src/pages/admin/` are lazy-loaded behind `<Suspense>` boundaries in `src/App.tsx`, keeping the public visitor bundle lean.
- **Server-state synchronization:** Queries and mutations go through TanStack Query so creating, editing, or deleting listings/enquiries updates cached views predictably.
- **Accessible component primitives:** Forms, dialogs, drawers, tables, and dropdowns are built on Radix UI primitives (`src/components/ui/`) styled with Tailwind CSS tokens (`src/index.css`).
- **SEO & structured data:** `src/components/PageMeta.tsx` updates per-route document titles and descriptions, while `src/components/JsonLd.tsx` injects Schema.org JSON-LD for the organization, property listings, and blog posts.

---

## 7. Backend Architecture

The backend uses Supabase's serverless model with three Deno Edge Functions under `supabase/functions/`:

- `manage-admins/index.ts` — Authenticated admin-only endpoint (`verify_jwt = true`) that manages admin account creation, listing, deletion, password updates, and password-reset emails, with super-admin protection controlled via `SUPER_ADMIN_EMAILS`.
- `send-enquiry-notification/index.ts` — Validates the payload, verifies that a matching `enquiries` record was inserted within the last 5 minutes, applies rate limiting, HTML-escapes inputs, and emails the configured agency inbox via Resend.
- `send-seller-notification/index.ts` — Verifies recent `property_submissions` records before sending a formatted alert with submitted property details and photos to the agency inbox.

---

## 8. Database Architecture

PostgreSQL manages seven core tables—all protected by Row Level Security:

- `properties` — Core listing inventory (type, price, location, beds, baths, area, amenities, status, featured flag).
- `property_images` — Ordered gallery image URLs linked to `properties`.
- `enquiries` — Buyer/renter leads with contact details, message, and pipeline status.
- `property_submissions` — Owner-submitted property details and uploaded photos.
- `blog_posts` — Markdown articles with slug, SEO fields, cover image, and draft/published status.
- `user_roles` — Role assignments (`admin`, `moderator`, `user`) isolated from user-editable profile metadata.
- `audit_logs` — Administrative action history.

See the entity-relationship diagram and access matrix in [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 9. Authentication & Role-Based Access

1. Admins authenticate through Supabase Auth at the configurable `VITE_ADMIN_BASE_PATH` login route.
2. `AuthContext` resolves the user's role from `user_roles` and exposes `isAdmin` to `AdminLayout`.
3. `AdminLayout` guards the admin UI, redirecting unauthenticated users to login and blocking non-admin users.
4. Every subsequent database query carries the user's JWT and is independently verified by Postgres Row Level Security policies using `public.has_role()`.

---

## 10. API Integrations & External Services

- **Supabase:** PostgreSQL database, PostgREST API, Auth, Storage (`property-images`, `blog-images`, `seller-photos`), and Deno Edge Functions.
- **Resend:** Transactional email delivery invoked exclusively from server-side Edge Functions.
- **Optional Lead Webhooks:** `Contact.tsx` and `ApartmentsForSaleColombo.tsx` support optional fire-and-forget mirroring to Make.com (`VITE_MAKE_WEBHOOK_URL`) and Google Sheets Apps Script (`VITE_SHEETS_WEBHOOK_URL`) when configured in `.env`. The Postgres record remains the system of record.

---

## 11. Environment Variables & Configuration

Copy `.env.example` to `.env` and populate values from your own development Supabase project:

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Client | Base URL of your Supabase project |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Client | Browser-safe anon key (subject to RLS) |
| `VITE_ADMIN_BASE_PATH` | Client | Optional base path for admin login/reset routes (default: `/admin-portal`) |
| `VITE_MAKE_WEBHOOK_URL` | Client | Optional automation webhook URL for contact form mirroring |
| `VITE_SHEETS_WEBHOOK_URL` | Client | Optional Google Apps Script URL for landing-page lead mirroring |

**Server-side Edge Function secrets** (set via Supabase Dashboard or `supabase secrets set`, never in `.env`):
`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `SUPER_ADMIN_EMAILS`, `ADMIN_NOTIFICATION_EMAIL`, `EMAIL_FROM_ADDRESS`, `ADMIN_BASE_PATH`.

---

## 12. Local Installation & Development

### Prerequisites
- Node.js 20+ (or Bun 1.1+)
- A development Supabase project (do not connect local development to a production database)

### Setup & Run

```sh
git clone https://github.com/Ridharshan514/VP_Properties.git
cd VP_Properties

cp .env.example .env
# Edit .env with your own development Supabase URL and anon key

npm install
npm run dev
```

The Vite dev server starts at `http://localhost:8080`.

---

## 13. Build & Testing

```sh
npm run build      # Production static bundle in dist/
npm run preview    # Preview the production build locally
npm run lint       # Run ESLint across the codebase
bun test           # Run RLS policy integration tests (requires populated .env)
```

---

## 14. Database Setup

Raw production SQL migrations are excluded from this public repository. To run the application against a fresh development Supabase project:

1. Create the seven tables described in [ARCHITECTURE.md](ARCHITECTURE.md) matching the TypeScript definitions in `src/integrations/supabase/types.ts`.
2. Enable Row Level Security on all tables and define policies matching the access matrix in [ARCHITECTURE.md](ARCHITECTURE.md).
3. Create the three storage buckets (`property-images`, `blog-images`, `seller-photos`).
4. Deploy the Edge Functions in `supabase/functions/` and configure their server-side secrets.

---

## 15. Security Considerations

- Authorization is enforced at the database layer via Postgres Row Level Security rather than trusting client-side checks alone.
- Edge Functions verify database record existence before sending notification emails to prevent open mail relay abuse.
- No production secrets, service-role keys, live webhook URLs, or private customer data are stored in this repository.

See [SECURITY.md](SECURITY.md) for the complete security overview.

---

## 16. Future Improvements

- **Server-side webhook relay:** Move optional spreadsheet and automation webhook calls behind a Supabase Edge Function so external endpoints stay off the client entirely.
- **Seller submissions review UI:** Add a dedicated admin route to review and convert `property_submissions` directly into published `properties`.
- **Signed URLs for private seller photos:** Serve owner-uploaded photos via short-lived signed storage URLs.
- **Server-side full-text search:** Transition catalogue filtering to Postgres full-text search as listing volume grows.
- **Automated unit & component test suite:** Expand test coverage alongside the existing RLS policy integration tests.
