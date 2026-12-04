# Architecture

This document explains how the VP Properties platform is structured: request paths, frontend state management, database schema and Row Level Security (RLS), authentication and role-based access control, and serverless Edge Functions.

---

## 1. System Overview

```mermaid
flowchart TD
    Browser["Browser (React 18 + Vite SPA)"]
    PublicRoutes["Public Routes (/, /properties, /blog, /contact)"]
    AdminRoutes["Admin Routes (/admin/*, lazy-loaded & gated)"]
    Forms["Lead & Seller Forms"]

    SupabaseClient["Supabase JS Client (Anon Key / User Session)"]
    Postgres["Supabase Postgres (7 Tables + Row Level Security)"]
    Storage["Supabase Storage (3 Buckets)"]
    EdgeFns["Supabase Edge Functions (Deno Runtime)"]
    Resend["Resend Transactional Email API"]
    Webhooks["Optional Lead Webhooks (Make / Google Sheets)"]

    Browser --> PublicRoutes
    Browser --> AdminRoutes
    Browser --> Forms

    PublicRoutes --> SupabaseClient
    AdminRoutes --> SupabaseClient
    Forms --> SupabaseClient
    Forms --> EdgeFns
    Forms -.-> Webhooks

    SupabaseClient --> Postgres
    SupabaseClient --> Storage
    EdgeFns --> Postgres
    EdgeFns --> Resend
```

There is no custom Node/Express application server. The React SPA communicates with Supabase directly using the browser-safe client key, while all security-critical boundaries—row visibility, writes, role verification, admin account provisioning, and outbound email—are enforced by Postgres Row Level Security or Deno Edge Functions.

---

## 2. Frontend Architecture

### Routing & Code Splitting
`src/App.tsx` divides the route table into three logical groups:
1. **Authentication routes** — Admin sign-in and password recovery, mounted under a configurable base path (`src/lib/admin-routes.ts` reading `VITE_ADMIN_BASE_PATH`).
2. **Admin routes (`/admin/*`)** — Dashboard, properties, enquiries, blog CMS, admin users, audit logs, and settings. Every admin page is lazy-loaded via `React.lazy()` and wrapped in `<Suspense>`, ensuring public visitors never download the admin bundle.
3. **Public routes** — Home (`/`), property catalogue (`/properties`), listing detail (`/properties/:id`), Colombo apartments landing page (`/apartments-for-sale-colombo`), blog (`/blog`, `/blog/:slug`), services, about, contact, and legal pages.

### State Management
- **Server state:** Managed by TanStack Query (`@tanstack/react-query`) with structured query keys so mutations invalidate affected views automatically.
- **Auth & role state:** Managed by `src/contexts/AuthContext.tsx`, which subscribes to `supabase.auth.onAuthStateChange` and resolves the signed-in user's role from `user_roles`.
- **Form state:** Managed by `react-hook-form` with Zod validation schemas.
- **UI & design system:** Tailwind CSS design tokens in `src/index.css`, 49 accessible Radix/shadcn-ui primitives in `src/components/ui/`, and reusable Framer Motion primitives in `src/components/motion/`.

---

## 3. Database Architecture & Schema

Raw SQL migration files are intentionally excluded from this public portfolio repository. The production Postgres schema consists of seven relational tables, all with Row Level Security enabled:

```mermaid
erDiagram
    PROPERTIES ||--o{ PROPERTY_IMAGES : "has gallery"
    PROPERTIES ||--o{ ENQUIRIES : "referenced by"
    AUTH_USERS ||--o| USER_ROLES : "assigned role"
    AUTH_USERS ||--o{ AUDIT_LOGS : "records action"

    PROPERTIES {
        uuid id PK
        text title
        text property_type
        text listing_type
        numeric price
        text location
        int bedrooms
        int bathrooms
        numeric area_sqft
        text_array amenities
        text status
        boolean featured
        timestamptz created_at
    }

    PROPERTY_IMAGES {
        uuid id PK
        uuid property_id FK
        text image_url
        int display_order
    }

    ENQUIRIES {
        uuid id PK
        uuid property_id FK
        text name
        text email
        text phone
        text message
        text status
        timestamptz created_at
    }

    PROPERTY_SUBMISSIONS {
        uuid id PK
        text seller_name
        text email
        text phone
        text property_title
        text property_type
        text location
        text expected_price
        text_array photo_urls
        text status
        timestamptz created_at
    }

    BLOG_POSTS {
        uuid id PK
        text slug UK
        text title
        text content
        text cover_image
        text meta_description
        text status
        timestamptz published_at
    }

    USER_ROLES {
        uuid id PK
        uuid user_id FK
        app_role role
        timestamptz created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        text action
        text entity_type
        text entity_id
        jsonb details
        timestamptz created_at
    }
```

### Storage Buckets
| Bucket | Visibility | Purpose |
| :--- | :--- | :--- |
| `property-images` | Public read, admin write | Property listing galleries |
| `blog-images` | Public read, admin write | Blog post cover images and inline media |
| `seller-photos` | Private (admin read) | Owner-uploaded photos submitted via the seller onboarding form |

---

## 4. Authentication & Role-Based Access Control (RBAC)

```mermaid
sequenceDiagram
    participant User as Admin Browser
    participant Guard as AdminLayout / AuthContext
    participant Auth as Supabase Auth
    participant DB as Postgres (RLS)

    User->>Auth: Sign in (email + password)
    Auth-->>User: JWT Session stored in localStorage
    Guard->>DB: Query user_roles for auth.uid()
    DB-->>Guard: Role = "admin"
    alt Not authenticated
        Guard-->>User: Redirect to ADMIN_LOGIN_PATH
    else Authenticated but not admin
        Guard-->>User: Render Access Denied screen
    else Authenticated admin
        Guard-->>User: Render /admin/* route tree
        User->>DB: Subsequent reads/writes with JWT
        DB->>DB: Evaluate RLS policies via has_role()
        DB-->>User: Authorized rows only
    end
```

### Access Matrix Summary
| Table | Anonymous Visitor | Authenticated Admin |
| :--- | :--- | :--- |
| `properties` & `property_images` | Read | Full CRUD |
| `blog_posts` | Read (`status = 'published'` only) | Full CRUD (drafts + published) |
| `enquiries` & `property_submissions` | Constrained insert only | Read, update status, delete |
| `user_roles` | None | Self-read only; mutations via `manage-admins` Edge Function |
| `audit_logs` | None | Insert and read |

### Key RBAC Design Decisions
- **Defense in depth:** Frontend route guards (`AdminLayout.tsx`) control UX, while Postgres RLS policies enforce actual data access on every request.
- **Role isolation:** Roles are stored in `user_roles` (`admin`, `moderator`, `user`), never in user-editable auth metadata.
- **Self-scoped helper:** `public.has_role(user_id, role)` verifies `user_id = auth.uid()` and revokes `EXECUTE` from `public` and `anon`.
- **Super-admin protection:** `supabase/functions/manage-admins/index.ts` reads `SUPER_ADMIN_EMAILS` from the server environment to hide and protect owner accounts from modification or deletion by regular admins.

---

## 5. Serverless Edge Functions

Located in `supabase/functions/` (Deno runtime):

1. **`manage-admins`** (`verify_jwt = true`): Verifies the caller's JWT and admin role, then uses the service-role client to list admins, create new admin accounts, delete admins, update passwords, and send password-reset emails.
2. **`send-enquiry-notification`**: Validates request fields, confirms a matching row was inserted into `enquiries` within the last 5 minutes (preventing email relay abuse), applies per-email rate limiting, HTML-escapes user inputs, and sends an alert to `ADMIN_NOTIFICATION_EMAIL` via Resend.
3. **`send-seller-notification`**: Follows the same server-side record verification and HTML-escaping pattern against `property_submissions` before notifying the agency inbox.
