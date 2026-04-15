# M3TA Empire

A lightweight Next.js landing page starter with Supabase auth and a live data demo.

## What’s included

- Next.js 16 app router starter
- Supabase browser client wiring
- Passwordless magic-link authentication
- Sample message feed demo using `m3ta_messages`
- Server-side Supabase auth helper (`src/lib/supabaseServer.ts`)
- Vercel deployment configuration (`vercel.json`)

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment

The app uses these public Supabase variables from `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key
NEXT_PUBLIC_ADMIN_EMAILS=admin@example.com
```

The `NEXT_PUBLIC_ADMIN_EMAILS` value controls admin-only access to `/dashboard`.

For local development, copy `.env.example` to `.env.local` and update the values with your Supabase project settings.

## Supabase demo table

Create a table named `m3ta_messages` in your Supabase project for the feed demo:

- `id` — integer, primary key
- `content` — text
- `user_email` — text
- `inserted_at` — timestamptz, default `now()`

If the table is not present, auth will still work and the page will display a setup note.

## Supabase schema file

A ready-to-run SQL schema is included at `supabase/schema.sql`.
Use it to create the `m3ta_messages` table and enable RLS for safe authenticated inserts.

## Dashboard route

Visit `/dashboard` after signing in to see a private Supabase dashboard with server-side admin access control.
The route is guarded by `NEXT_PUBLIC_ADMIN_EMAILS` and redirects non-admin sign-ins back to `/`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Create a new Vercel project and connect your GitHub repo.
3. Add the environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_ADMIN_EMAILS`
4. Use the build command:

```bash
npm run build
```

Vercel will automatically detect this Next.js app and deploy it.

## Activity chart and top contributors

The dashboard includes a 7-day message activity chart plus a leaderboard of top message contributors.

## Next steps

- Customize the hero copy and visual brand
- Add production Row Level Security policies for authenticated writes
- Expand the `m3ta_messages` model for your project
