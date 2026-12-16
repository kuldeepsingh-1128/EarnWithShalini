-- Initial schema for Earn With Shalini on Supabase Postgres 17
-- Follows Supabase Postgres Best Practices & explicit Data API GRANT rules

-- Reusable updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profiles (Admin metadata linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Shalini Shekhawat',
  email text not null,
  avatar_url text not null default '',
  avatar_path text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Categories
create table if not exists public.categories (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique,
  description text not null default '',
  scope text not null default 'all' check (scope in ('all', 'video', 'course', 'note')),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_scope_active_order_idx
  on public.categories (scope, is_active, sort_order, name);

-- 3. Videos
create table if not exists public.videos (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) >= 3),
  slug text not null unique,
  description text not null default '',
  youtube_url text not null,
  youtube_video_id text not null,
  embed_url text not null,
  thumbnail_url text not null default '',
  video_type text not null default 'standard' check (video_type in ('standard', 'short')),
  category_id bigint references public.categories(id) on delete restrict,
  tags text[] not null default '{}',
  duration text not null default '',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  published_at timestamptz,
  source text not null default 'manual' check (source in ('manual', 'youtube_api')),
  youtube_published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists videos_category_id_idx on public.videos (category_id);
create index if not exists videos_published_featured_created_idx
  on public.videos (is_published, is_featured desc, created_at desc);
create index if not exists videos_youtube_video_id_idx on public.videos (youtube_video_id);

-- 4. Courses
create table if not exists public.courses (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) >= 3),
  slug text not null unique,
  short_description text not null default '',
  description text not null check (char_length(trim(description)) >= 10),
  thumbnail_url text not null default '',
  thumbnail_path text not null default '',
  category_id bigint references public.categories(id) on delete restrict,
  instructor text not null default 'Shalini Shekhawat',
  level text not null default 'Beginner' check (level in ('Beginner', 'Intermediate', 'Advanced', 'All Levels')),
  duration text not null default '',
  learning_objectives text[] not null default '{}',
  lesson_count integer not null default 0 check (lesson_count >= 0),
  access_type text not null default 'free' check (access_type in ('free', 'paid')),
  price numeric(10, 2) not null default 0 check (price >= 0),
  currency text not null default 'INR',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists courses_category_id_idx on public.courses (category_id);
create index if not exists courses_published_featured_created_idx
  on public.courses (is_published, is_featured desc, created_at desc);
create index if not exists courses_level_published_idx on public.courses (level, is_published);

-- 5. Lessons
create table if not exists public.lessons (
  id bigint generated always as identity primary key,
  course_id bigint not null references public.courses(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 3),
  slug text not null,
  summary text not null default '',
  content text not null default '',
  sort_order integer not null default 1 check (sort_order >= 1),
  youtube_url text not null default '',
  youtube_video_id text not null default '',
  embed_url text not null default '',
  video_id bigint references public.videos(id) on delete set null,
  duration text not null default '',
  is_preview boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lessons_course_order_idx on public.lessons (course_id, sort_order, created_at);
create index if not exists lessons_course_published_idx on public.lessons (course_id, is_published);
create index if not exists lessons_video_id_idx on public.lessons (video_id);

-- 6. Lesson Resources (PDF attachments)
create table if not exists public.lesson_resources (
  id bigint generated always as identity primary key,
  lesson_id bigint not null references public.lessons(id) on delete cascade,
  title text not null,
  file_url text not null,
  storage_path text not null default '',
  file_type text not null default 'application/pdf',
  file_size_bytes bigint not null default 0 check (file_size_bytes >= 0),
  created_at timestamptz not null default now()
);

create index if not exists lesson_resources_lesson_id_idx on public.lesson_resources (lesson_id);

-- 7. Notes
create table if not exists public.notes (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) >= 3),
  slug text not null unique,
  description text not null default '',
  category_id bigint references public.categories(id) on delete restrict,
  file_url text not null,
  file_path text not null default '',
  file_name text not null,
  file_size_bytes bigint not null default 0 check (file_size_bytes >= 0),
  mime_type text not null default 'application/pdf',
  thumbnail_url text not null default '',
  thumbnail_path text not null default '',
  download_count integer not null default 0 check (download_count >= 0),
  is_featured boolean not null default false,
  is_published boolean not null default true,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notes_category_id_idx on public.notes (category_id);
create index if not exists notes_published_featured_created_idx
  on public.notes (is_published, is_featured desc, created_at desc);

-- 8. Enquiries (Admin-only reads/updates; public inserts via Edge Function)
create table if not exists public.enquiries (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) >= 2),
  email text not null,
  phone text not null default '',
  subject text not null check (char_length(trim(subject)) >= 3),
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  admin_notes text not null default '',
  ip_hash text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index if not exists enquiries_ip_created_idx on public.enquiries (ip_hash, created_at desc);

-- 9. Site Settings (Publicly readable display config)
create table if not exists public.site_settings (
  id bigint generated always as identity primary key,
  key text not null unique default 'primary',
  brand_name text not null default 'Earn With Shalini',
  hero jsonb not null default '{"eyebrow":"Welcome to Earn With Shalini","headline":"Learn, Grow & Build Your Knowledge with Shalini","subheadline":"Explore educational videos, learning resources and structured courses designed to help you understand business concepts and develop your skills.","portraitUrl":"","portraitPath":"","primaryCtaText":"Explore Courses","secondaryCtaText":"Watch Videos"}'::jsonb,
  about jsonb not null default '{"heading":"Practical Learning Built on Clarity & Consistency","shortBio":"Shalini Shekhawat shares structured educational lessons, practical study guides, and video resources through Earn With Shalini to help learners understand business concepts and build everyday skills.","journey":"Through her educational platform and YouTube channel @EarnWithShalini, Shalini organizes clear learning resources, topic-based courses, and downloadable PDF notes so visitors can study at their own pace.","mission":"To provide accessible, structured, and transparent educational resources that support continuous personal growth and practical business understanding.","vision":"A well-organized digital learning space where learners can revisit foundational concepts, structured notes, and curated video sessions whenever they need them.","educationalFocus":"Content across videos, courses, and PDF study notes focuses on conceptual understanding, skill development, communication, and organized learning workflows.","flpAssociation":"Shalini Shekhawat is an independent businesswoman associated with Forever Living Products (FLP). This website is her independent personal branding and educational platform—it is not an official corporate website of Forever Living Products.","portraitUrl":"","portraitPath":"","pullQuote":"Consistent learning builds lasting clarity."}'::jsonb,
  social_links jsonb not null default '{"youtube":"https://www.youtube.com/@EarnWithShalini","instagram":"","facebook":"","linkedin":"","whatsapp":""}'::jsonb,
  public_contact jsonb not null default '{"showPublicContactInfo":false,"publicEmail":"","publicPhone":"","location":""}'::jsonb,
  compliance jsonb not null default '{"flpDisclaimer":"Earn With Shalini is an independent personal educational platform created by Shalini Shekhawat, who is independently associated with Forever Living Products (FLP). This website is not the official Forever Living Products corporate website. All videos, courses, and notes are shared strictly for educational and informational purposes. Individual outcomes depend on personal effort, dedication, and skills—no earnings, financial success, or product/medical claims are guaranteed.","privacyPolicy":"We respect your privacy. Information submitted through the contact form (such as your name, email address, optional phone number, subject, and message) is used solely to respond to your enquiry. We do not sell or rent visitor contact information to third parties. Embedded YouTube videos and hosted PDF resources may follow standard third-party privacy practices of YouTube and our cloud media provider.","termsAndConditions":"All courses, PDF study notes, and original written materials published on Earn With Shalini are intended for personal educational use. Unauthorized redistribution, commercial resale, or misrepresentation of content as official corporate Forever Living Products material is prohibited. Embedded YouTube videos remain subject to YouTube Terms of Service."}'::jsonb,
  seo jsonb not null default '{"defaultTitle":"Earn With Shalini | Learn, Grow & Build Your Knowledge","defaultDescription":"Educational videos, structured courses, and downloadable study notes by Shalini Shekhawat."}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Private Contact Settings (Admin-only draft contact details)
create table if not exists public.admin_contact_settings (
  id bigint generated always as identity primary key,
  key text not null unique default 'primary',
  show_public_contact_info boolean not null default false,
  public_email text not null default '',
  public_phone text not null default '',
  location text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Updated_at triggers
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists videos_set_updated_at on public.videos;
create trigger videos_set_updated_at before update on public.videos
  for each row execute function public.set_updated_at();

drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at before update on public.courses
  for each row execute function public.set_updated_at();

drop trigger if exists lessons_set_updated_at on public.lessons;
create trigger lessons_set_updated_at before update on public.lessons
  for each row execute function public.set_updated_at();

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at before update on public.notes
  for each row execute function public.set_updated_at();

drop trigger if exists enquiries_set_updated_at on public.enquiries;
create trigger enquiries_set_updated_at before update on public.enquiries
  for each row execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

drop trigger if exists admin_contact_settings_set_updated_at on public.admin_contact_settings;
create trigger admin_contact_settings_set_updated_at before update on public.admin_contact_settings
  for each row execute function public.set_updated_at();

-- Auto-sync courses.lesson_count when lessons change
create or replace function public.sync_course_lesson_count()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  target_course_id bigint;
begin
  target_course_id := coalesce(new.course_id, old.course_id);
  update public.courses
    set lesson_count = (
      select count(*)::integer
      from public.lessons
      where course_id = target_course_id and is_published = true
    )
  where id = target_course_id;
  return null;
end;
$$;

drop trigger if exists lessons_sync_course_count on public.lessons;
create trigger lessons_sync_course_count
  after insert or update of course_id, is_published or delete on public.lessons
  for each row execute function public.sync_course_lesson_count();

-- Explicit GRANTs required by Supabase Data API (2026 privileges update)
grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.videos, public.courses, public.lessons, public.lesson_resources, public.notes, public.site_settings
  to anon, authenticated;

grant insert, update, delete on public.categories, public.videos, public.courses, public.lessons, public.lesson_resources, public.notes, public.site_settings
  to authenticated;

grant select, insert, update, delete on public.profiles, public.enquiries, public.admin_contact_settings
  to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated;

-- Enable Row Level Security on every exposed table
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.videos enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.notes enable row level security;
alter table public.enquiries enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_contact_settings enable row level security;

-- Profiles RLS (Owner Admin only, using app_metadata)
create policy "Admin can view own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.uid()) = id and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Categories RLS
create policy "Public can view active categories and admin views all"
  on public.categories for select to anon, authenticated
  using (is_active = true or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert categories"
  on public.categories for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update categories"
  on public.categories for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete categories"
  on public.categories for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Videos RLS
create policy "Public can view published videos and admin views all"
  on public.videos for select to anon, authenticated
  using (is_published = true or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert videos"
  on public.videos for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update videos"
  on public.videos for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete videos"
  on public.videos for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Courses RLS
create policy "Public can view published courses and admin views all"
  on public.courses for select to anon, authenticated
  using (is_published = true or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert courses"
  on public.courses for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update courses"
  on public.courses for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete courses"
  on public.courses for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Lessons RLS
create policy "Public can view published lessons of published courses"
  on public.lessons for select to anon, authenticated
  using (
    (
      is_published = true
      and exists (
        select 1 from public.courses c
        where c.id = lessons.course_id and c.is_published = true
      )
    )
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can insert lessons"
  on public.lessons for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update lessons"
  on public.lessons for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete lessons"
  on public.lessons for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Lesson Resources RLS
create policy "Public can view resources of published lessons"
  on public.lesson_resources for select to anon, authenticated
  using (
    exists (
      select 1 from public.lessons l
      join public.courses c on c.id = l.course_id
      where l.id = lesson_resources.lesson_id
        and l.is_published = true
        and c.is_published = true
    )
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can insert lesson resources"
  on public.lesson_resources for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update lesson resources"
  on public.lesson_resources for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete lesson resources"
  on public.lesson_resources for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Notes RLS
create policy "Public can view published notes and admin views all"
  on public.notes for select to anon, authenticated
  using (is_published = true or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert notes"
  on public.notes for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update notes"
  on public.notes for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete notes"
  on public.notes for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Enquiries RLS (Admin only; inserts handled via Edge Function with service_role)
create policy "Admin can view enquiries"
  on public.enquiries for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update enquiries"
  on public.enquiries for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete enquiries"
  on public.enquiries for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Site Settings RLS
create policy "Public can view site settings"
  on public.site_settings for select to anon, authenticated
  using (true);

create policy "Admin can insert site settings"
  on public.site_settings for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update site settings"
  on public.site_settings for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Admin Private Contact Settings RLS
create policy "Admin can manage private contact settings"
  on public.admin_contact_settings for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert private contact settings"
  on public.admin_contact_settings for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update private contact settings"
  on public.admin_contact_settings for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Seed primary site settings rows
insert into public.site_settings (key) values ('primary') on conflict (key) do nothing;
insert into public.admin_contact_settings (key) values ('primary') on conflict (key) do nothing;

-- Storage Buckets & Policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('brand-assets', 'brand-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('learning-materials', 'learning-materials', true, 15728640, array['application/pdf'])
on conflict (id) do nothing;

-- Public buckets serve public URLs directly without exposing bucket listing to anon.
-- Admin gets SELECT + INSERT + UPDATE + DELETE to support listing, upload, upsert, and cleanup.
create policy "Admin can view brand assets and learning materials"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('brand-assets', 'learning-materials')
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can upload brand assets and learning materials"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('brand-assets', 'learning-materials')
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can update brand assets and learning materials"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('brand-assets', 'learning-materials')
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id in ('brand-assets', 'learning-materials')
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can delete brand assets and learning materials"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('brand-assets', 'learning-materials')
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
