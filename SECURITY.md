# Security Policy

This document outlines the security architecture of the VP Properties platform and how to report security issues responsibly.

---

## Security Architecture

### Database & Row Level Security (RLS)
- **RLS enabled across all application tables:** Access control is enforced at the Postgres layer rather than relying solely on frontend route guards.
- **Explicit role scoping:** Administrative policies require an authenticated session and a verified role via `public.has_role()`, preventing anonymous requests from matching privileged rules.
- **Self-scoped role checks:** `public.has_role(user_id, role)` restricts callers to checking their own identity (`user_id = auth.uid()`), with `EXECUTE` revoked from `public` and `anon`.
- **Protected role table:** `user_roles` permits users to read only their own role assignment. Role mutations (creating, modifying, or removing admins) are handled exclusively through the server-side `manage-admins` Edge Function using the service-role key.
- **Constrained public inserts:** Public enquiry and seller submission policies validate required fields and honeypot constraints to block automated spam inserts.

### Server-Side Edge Functions
- **Environment-only secrets:** Privileged credentials (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `SUPER_ADMIN_EMAILS`, `ADMIN_NOTIFICATION_EMAIL`) are read exclusively from the Deno function environment and are never bundled into client code.
- **Record verification before email dispatch:** Notification functions verify that a matching, recently created row exists in Postgres before sending an email, preventing unauthenticated email relay abuse.
- **Agency-only notification routing:** Outbound notifications are sent only to the configured agency inbox (`ADMIN_NOTIFICATION_EMAIL`), not to arbitrary caller-supplied email addresses.
- **Input validation & HTML escaping:** Request payloads are validated for type and length, and user-provided values are HTML-escaped before being interpolated into email templates.

### Frontend & Transport
- **Code-split admin panel:** Administrative routes are lazy-loaded behind React `Suspense` boundaries and guarded by `AuthContext` session and role checks.
- **Security headers:** Content-Security-Policy (CSP), `X-Content-Type-Options: nosniff`, `referrer-policy`, and `form-action` restrictions are configured in `index.html`.
- **Configurable admin path:** The admin authentication base path is configurable via `VITE_ADMIN_BASE_PATH` rather than hardcoded.

---

## Excluded Production Artifacts

To protect the live business deployment, this public portfolio repository intentionally excludes:
- Production `.env` files, API keys, service-role keys, and database credentials
- Production Supabase project identifiers and raw SQL migration history
- Live third-party webhook endpoints and analytics container IDs
- Private business records, customer enquiries, and admin account identifiers

---

## Reporting a Vulnerability

If you discover a security issue, please report it privately to the repository maintainer rather than opening a public GitHub issue. Include the affected route or component, reproduction steps, and expected vs. actual behavior.
