## Summary

<!-- Briefly describe what this PR changes and why. -->

## Linked Issue

Closes #<!-- issue-number -->

## Changes Made

-
-

## Verification

- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` succeeds
- [ ] `npm run lint` checked on modified files
- [ ] Unit tests added or updated (if applicable)

## Code Review Checklist

### Code Quality & Maintainability
- [ ] Changes are focused and scoped to a single issue
- [ ] Strict TypeScript types used (no unnecessary `any`)
- [ ] No leftover debug logs, commented-out blocks, or unused imports

### Security
- [ ] No hardcoded secrets, API keys, webhook URLs, or personal emails
- [ ] User inputs are validated (Zod) and sanitized/escaped where rendered or exported
- [ ] Authentication, role checks, and RLS assumptions are preserved

### Performance & UX
- [ ] Lazy-loaded admin routes remain isolated from the public bundle
- [ ] Subscriptions, timers, and object URLs are cleaned up properly
- [ ] Responsive layout checked on mobile and desktop viewports
