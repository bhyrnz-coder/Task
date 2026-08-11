# TaskFlow

A minimal dark task/reminder dashboard with List, Kanban, and Calendar views.

## Stack

- Next.js + React + TypeScript
- Supabase PostgreSQL
- Vercel-ready

## Run locally

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Add your Supabase URL and anon key.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. Run:

```bash
npm install
npm run dev
```

Open http://localhost:3000

If Supabase credentials are not present, the app runs in demo mode with sample tasks.

## Deploy to Vercel

Push this folder to GitHub, import the repository into Vercel, and add:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Then deploy.

## Supabase security note

The included schema is intended for a private single-user prototype. It enables anonymous CRUD access. Before using this for sensitive or multi-user data, add Supabase Auth and a `user_id` column with user-specific RLS policies.
