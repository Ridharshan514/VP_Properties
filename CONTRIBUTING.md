# Contributing

This repository is a sanitized public portfolio version of the VP Properties platform. If you are running it locally to explore the architecture or test changes, please follow the guidelines below.

---

## Local Setup

1. Copy `.env.example` to `.env` and point it at your **own** development Supabase instance.
2. Install dependencies and start the development server:

```sh
npm install
npm run dev
```

---

## Coding Conventions

- **TypeScript:** Keep strict typing across components, hooks, and utilities; avoid `any` where practical.
- **Styling:** Use Tailwind CSS design tokens defined in `src/index.css` and reusable primitives in `src/components/ui/`.
- **Server State:** Fetch and mutate remote data through TanStack Query with consistent query keys so mutations invalidate affected views cleanly.
- **Forms:** Use `react-hook-form` paired with Zod validation schemas.
- **Security:** Never hardcode credentials, webhook URLs, admin emails, or production identifiers in source files. Use environment variables for client configuration and Deno environment secrets for Edge Functions.

---

## Verification

Before opening a pull request, run:

```sh
npm run lint
npm run build
```

If you have configured a development Supabase project in `.env` and have Bun installed, you can also run the RLS policy test:

```sh
bun test
```
