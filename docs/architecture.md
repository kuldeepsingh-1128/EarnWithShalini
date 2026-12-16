# System Architecture Overview

## Stack
- **Frontend:** React 18, Vite, JavaScript (ES6+), Tailwind CSS, React Router DOM, TanStack Query, React Hook Form, Zod, Lucide React
- **Backend & Database:** Supabase (PostgreSQL 17 with Row-Level Security, Auth, Storage, and Deno Edge Functions)
- **Media Storage:** Supabase Storage (`brand-assets` for portraits/thumbnails/avatars, `learning-materials` for PDFs)
- **Deployment:** Vercel (frontend), Supabase (database, auth, storage, edge functions)

## Supabase Architecture (`supabase/`)
- `migrations/` — Versioned PostgreSQL tables, FK indexes, `updated_at` and `lesson_count` triggers, explicit Data API `GRANT`s, Storage buckets, and `app_metadata.role = 'admin'` RLS policies
- `functions/submit-enquiry/` — Validates contact form submissions, filters honeypot spam, applies IP-hash rate limiting, and stores enquiries safely without exposing `enquiries` table writes to `anon`
- `functions/track-note-download/` — Atomically increments `notes.download_count` for published PDFs
- `functions/sync-youtube/` — Admin-only Edge Function for optional YouTube Data API v3 channel synchronization
- `scripts/` — CLI admin provisioning (`seedAdmin.mjs`) and dev category seeding (`seedDevData.mjs`)
