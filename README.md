# Comtellion NERD Portal

React and Vite frontend for Comtellion's NERD registration support portal.

## Local development

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env.local`, then set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the Supabase project's API settings. These are browser-visible project values; never put a Supabase service-role key in a `VITE_` variable or frontend source.

Without those values, the public pages load but account registration and sign-in are unavailable.

## Supabase setup

1. Create a Supabase project and configure email/password authentication.
2. Apply `supabase/migrations/20261207150000_initial_portal_schema.sql` in the Supabase SQL Editor.
3. Configure the site's production and preview URLs in Supabase Auth's allowed redirect URLs. Include `/reset-password` for password recovery.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel for the appropriate environments, then redeploy.
5. To grant staff access, change the profile role to `staff` or `admin` through a trusted administrative process. Never allow a browser client to assign its own role.

The migration creates profiles, applications, payment records, document metadata, status history, row-level security policies, and a private `application-documents` storage bucket. Customer application submissions and document uploads now use these tables and storage policies. Payment processing and admin review workflows are not connected yet. Before accepting real customer data, confirm the privacy notice and retention policy, and test the database and storage access rules with customer and staff accounts.

## Available scripts

- `npm run dev` — start the Vite development server.
- `npm run build` — create the production bundle in `dist`.
- `npm run lint` — run ESLint.
- `npm run preview` — preview the production bundle locally.
