# Earn With Shalini

A full-stack personal branding and educational learning platform built for **Shalini Shekhawat** (`@EarnWithShalini`), associated independently with Forever Living Products (FLP).

Visitors can explore curated YouTube videos and Shorts, study structured courses with ordered lessons and downloadable PDF resources, download study notes, learn about Shalini's mission, and submit contact enquiries—while Shalini manages all content, portraits, enquiries, and site settings from a secure Admin Dashboard.

---

## Features

### Public Website
- **Home (`/`):** Hero with brand portrait frame, 3-pillar highlight bar, About preview, Featured Courses with category filtering, live database catalog counts, Featured YouTube Videos with modal player, Latest Notes, and CTA banner.
- **About (`/about`):** Admin-editable personal journey, mission, vision, educational focus, transparent FLP association notice, and YouTube CTA.
- **Videos (`/videos`):** Search, category filters, format filters (`All Formats`, `Full Videos`, `Shorts`), official `youtube-nocookie.com` embed player, `Watch on YouTube` links, and pagination.
- **Courses (`/courses`, `/courses/:slug`):** Search, category & level filters, learning objectives, interactive curriculum viewer with ordered video lessons, downloadable PDF attachments, and related videos. Future-ready `access_type` (`free` / `paid`) and `price` database schema (payments disabled until explicitly approved).
- **Notes (`/notes`):** Search, category filters, featured guides, PDF previews, file metadata, and tracked downloads.
- **Contact (`/contact`):** React Hook Form + Zod validated form protected by a honeypot trap and IP-hash rate limiting (`submit-enquiry` Edge Function). Private contact details remain hidden unless enabled in Admin Website Settings.
- **Compliance & Policies (`/privacy-policy`, `/terms`, `/disclaimer`):** Editable Privacy Policy, Terms & Conditions, and FLP Educational & Income Disclaimer.

### Admin Dashboard (`/admin/login`, `/admin/*`)
- **Secure Auth:** Supabase Auth email/password login (no public admin signup route), protected routes, and Postgres RLS enforcing server-managed `app_metadata.role = 'admin'`.
- **Overview Dashboard:** Real database counts and recent content/enquiry activity.
- **Manage Videos:** Auto-extracts YouTube Video ID, thumbnails, and Short/Standard format from URLs; publish/feature toggles; optional official YouTube Data API v3 sync.
- **Manage Courses & Lessons:** Course CRUD with image upload, ordered lesson management, up/down reordering (syncs `courses.lesson_count` via Postgres trigger), video linking, and multi-PDF attachments.
- **Manage Notes:** Persistent PDF + optional cover thumbnail uploads to Supabase Storage, publish/feature toggles, download tracking.
- **Manage Categories:** Scoped taxonomy (`all`, `video`, `course`, `note`) with foreign-key protection on delete.
- **Contact Enquiries:** Status workflow (`new`, `read`, `replied`, `archived`), internal admin notes, and deletion.
- **Website & Profile Settings:** Edit hero/about copy, upload portraits/avatars, configure social links, toggle public contact visibility, update legal/FLP disclaimers, and change password.

---

## Technology Stack

- **Frontend:** React 18, Vite 6, JavaScript (ES6+), Tailwind CSS 3, React Router DOM 7, TanStack Query 5, React Hook Form, Zod 4, Lucide React
- **Backend & Database:** Supabase PostgreSQL 17 (with Row-Level Security & triggers), Supabase Auth, Supabase Storage, Supabase Edge Functions (Deno)
- **Deployment:** Vercel (Frontend) + Supabase (Database, Auth, Storage, Edge Functions)

---

## Project Structure

```text
earn-with-shalini/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/       # ui/, layout/, cards/, media/, admin/
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── hooks/            # usePublicQueries, useAdminQueries, usePageMeta
│   │   ├── layouts/          # PublicLayout, AdminLayout
│   │   ├── lib/              # supabaseClient.js
│   │   ├── pages/            # public/ & admin/ routes
│   │   ├── services/         # publicService.js, adminService.js
│   │   ├── styles/           # index.css
│   │   └── utils/            # youtube.js, mappers.js, fileValidation.js, slugify.js, formatters.js, siteDefaults.js
│   ├── .env.example
│   ├── vercel.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── supabase/
│   ├── migrations/           # Postgres schema, triggers, explicit GRANTs, RLS & storage buckets
│   ├── functions/            # Edge Functions: submit-enquiry, track-note-download, sync-youtube
│   ├── scripts/              # seedAdmin.mjs, seedDevData.mjs
│   ├── .env.example
│   └── package.json
├── docs/
│   └── architecture.md
├── .gitignore
├── package.json
└── README.md
```

---

## Local Installation & Development

### 1. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix supabase install
```

### 2. Configure Environment Variables

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-publishable-key
VITE_YOUTUBE_CHANNEL_URL=https://www.youtube.com/@EarnWithShalini
VITE_SITE_URL=http://localhost:5173
```

Create `supabase/.env` from `supabase/.env.example` (used **only** for local CLI admin/dev seeding — never commit `.env` or expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code):
```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-or-secret-key
ADMIN_SEED_NAME=Shalini Shekhawat
ADMIN_SEED_EMAIL=your-admin-email@example.com
ADMIN_SEED_PASSWORD=YourStrongPassword123!
```

### 3. Start Local Development Server
```bash
npm run dev
```
The Vite dev server runs at `http://localhost:5173`.

### 4. Production Build Check
```bash
npm run build
```

---

## Database, Storage & Edge Functions Setup

1. **Migrations:** Apply the SQL files in `supabase/migrations/` in chronological order (`20261216143000_initial_schema.sql`, `20261216143500_optimize_rls_initplan.sql`) via Supabase SQL Editor, Supabase CLI (`supabase db push`), or MCP.
2. **Storage Buckets:** The initial migration creates `brand-assets` (public images, 5 MB max) and `learning-materials` (public PDFs, 15 MB max) with admin-only upload/update/delete RLS policies.
3. **Edge Functions:** Deploy the three functions in `supabase/functions/`:
   - `submit-enquiry` (`verify_jwt: false`) — validates contact enquiries, checks honeypot, enforces IP rate limit (6 requests / 15 min), writes to `public.enquiries`.
   - `track-note-download` (`verify_jwt: false`) — increments `notes.download_count` for published PDFs.
   - `sync-youtube` (`verify_jwt: true`) — admin-only optional YouTube Data API v3 channel sync.

### Optional YouTube Data API v3 Sync Secrets
To enable the **Sync YouTube API** button in `Manage Videos`, set these secrets on your Supabase project Edge Functions:
```bash
supabase secrets set YOUTUBE_API_KEY=your-google-api-key YOUTUBE_CHANNEL_ID=your-channel-id
```

---

## Initial Admin Account Setup (No Public Registration)

Admin registration is disabled on the website. Provision an admin account using one of these two methods:

### Option A: CLI Seed Script (Recommended)
1. Fill `supabase/.env` with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SEED_EMAIL`, and `ADMIN_SEED_PASSWORD` (minimum 8 characters).
2. Run:
   ```bash
   npm run seed:admin
   ```
   *(Pass `-- --reset-password` if rotating an existing admin password.)*

### Option B: Supabase Dashboard
1. Open **Supabase Dashboard → Authentication → Users → Add user → Create new user** (enable **Auto Confirm User**).
2. In **SQL Editor**, assign the admin claim in `raw_app_meta_data` and sync `public.profiles`:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where lower(email) = lower('your-admin-email@example.com');

   insert into public.profiles (id, name, email)
   select id, 'Shalini Shekhawat', email
   from auth.users
   where lower(email) = lower('your-admin-email@example.com')
   on conflict (id) do update set email = excluded.email;
   ```

*(Optional starter categories for development only: `npm run seed:dev`.)*

---

## Deployment Guide

### GitHub Setup
1. Initialize git in the project root (if not already initialized), verify `.gitignore` excludes `.env` and `node_modules/`, and push to a private or public GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial Earn With Shalini platform"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

### Deploy Frontend to Vercel
1. Import the GitHub repository in **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Verify build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL` = `https://<your-project-ref>.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_...`
   - `VITE_YOUTUBE_CHANNEL_URL` = `https://www.youtube.com/@EarnWithShalini`
   - `VITE_SITE_URL` = `https://<your-vercel-domain>`
5. `frontend/vercel.json` is preconfigured for SPA client-side routing (`/(.*) -> /index.html`).
6. In **Supabase Dashboard → Authentication → URL Configuration**, add your production Vercel URL to **Site URL** and **Redirect URLs**, and turn **Allow new users to sign up** off under **Authentication → Providers / Signups** once admin onboarding is complete.

---

## Client Handoff Quick Guide (For Shalini)
1. Visit `<your-live-domain>/admin/login` (or click **Admin Portal** in the footer) and sign in.
2. Create learning topics in **Manage Categories**.
3. Add YouTube links/Shorts in **Manage Videos** (auto-parses video ID & thumbnail).
4. Create courses in **Manage Courses**, then click **Lessons** to add ordered video lessons and attach PDFs in **Manage Lessons**.
5. Upload standalone PDF study guides in **Manage Notes**.
6. Update Hero/About text, upload portraits, manage social links, and toggle public contact info in **Website Settings**.
7. View visitor messages in **Contact Enquiries**.

---

## Troubleshooting

- **Admin login says "does not have administrator privileges":** The user exists in `auth.users` without `app_metadata.role = 'admin'`. Run `npm run seed:admin` or update `raw_app_meta_data` via SQL.
- **403 / permission denied on queries:** Confirm both SQL migrations ran cleanly (including explicit `GRANT` statements and RLS policies).
- **PDF or image upload fails:** Verify the file is a genuine PDF (`<= 15 MB`) or JPEG/PNG/WebP (`<= 5 MB`) and that the user is signed in with `app_metadata.role = 'admin'`.
- **Vercel 404 on page refresh:** Ensure Vercel **Root Directory** is `frontend` so `frontend/vercel.json` rewrites take effect.
- **YouTube Sync returns configuration error:** Set `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_ID` in Supabase Edge Function Secrets, or add videos manually via URL.
