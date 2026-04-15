# Changelog

## Unreleased

- Hardened `/dashboard` by redirecting unauthenticated and unauthorized users back to the home page.
- Added deploy guidance for Vercel and a local `.env.example` template.
- Added shipping notes to the README to document the implemented features.
- Verified the starter now includes passwordless Supabase auth, message feed demo, server-side access control, and dashboard analytics.
- Added `vercel.json` for production-ready Vercel deployment configuration.
- Created `src/lib/supabaseServer.ts` as a shared server-side helper for Supabase auth logic.
- Refactored dashboard page to use the new server helper for cleaner code reuse.
