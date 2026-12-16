-- Wrap auth.jwt() cleanly in its own scalar subquery so Postgres caches it per statement (initplan)

-- Profiles
drop policy if exists "Admin can view own profile" on public.profiles;
create policy "Admin can view own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can insert own profile" on public.profiles;
create policy "Admin can insert own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update own profile" on public.profiles;
create policy "Admin can update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.uid()) = id and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Categories
drop policy if exists "Public can view active categories and admin views all" on public.categories;
create policy "Public can view active categories and admin views all"
  on public.categories for select to anon, authenticated
  using (is_active = true or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can insert categories" on public.categories;
create policy "Admin can insert categories"
  on public.categories for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update categories" on public.categories;
create policy "Admin can update categories"
  on public.categories for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete categories" on public.categories;
create policy "Admin can delete categories"
  on public.categories for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Videos
drop policy if exists "Public can view published videos and admin views all" on public.videos;
create policy "Public can view published videos and admin views all"
  on public.videos for select to anon, authenticated
  using (is_published = true or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can insert videos" on public.videos;
create policy "Admin can insert videos"
  on public.videos for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update videos" on public.videos;
create policy "Admin can update videos"
  on public.videos for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete videos" on public.videos;
create policy "Admin can delete videos"
  on public.videos for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Courses
drop policy if exists "Public can view published courses and admin views all" on public.courses;
create policy "Public can view published courses and admin views all"
  on public.courses for select to anon, authenticated
  using (is_published = true or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can insert courses" on public.courses;
create policy "Admin can insert courses"
  on public.courses for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update courses" on public.courses;
create policy "Admin can update courses"
  on public.courses for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete courses" on public.courses;
create policy "Admin can delete courses"
  on public.courses for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Lessons
drop policy if exists "Public can view published lessons of published courses" on public.lessons;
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
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin can insert lessons" on public.lessons;
create policy "Admin can insert lessons"
  on public.lessons for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update lessons" on public.lessons;
create policy "Admin can update lessons"
  on public.lessons for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete lessons" on public.lessons;
create policy "Admin can delete lessons"
  on public.lessons for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Lesson Resources
drop policy if exists "Public can view resources of published lessons" on public.lesson_resources;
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
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin can insert lesson resources" on public.lesson_resources;
create policy "Admin can insert lesson resources"
  on public.lesson_resources for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update lesson resources" on public.lesson_resources;
create policy "Admin can update lesson resources"
  on public.lesson_resources for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete lesson resources" on public.lesson_resources;
create policy "Admin can delete lesson resources"
  on public.lesson_resources for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Notes
drop policy if exists "Public can view published notes and admin views all" on public.notes;
create policy "Public can view published notes and admin views all"
  on public.notes for select to anon, authenticated
  using (is_published = true or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can insert notes" on public.notes;
create policy "Admin can insert notes"
  on public.notes for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update notes" on public.notes;
create policy "Admin can update notes"
  on public.notes for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete notes" on public.notes;
create policy "Admin can delete notes"
  on public.notes for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Enquiries
drop policy if exists "Admin can view enquiries" on public.enquiries;
create policy "Admin can view enquiries"
  on public.enquiries for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update enquiries" on public.enquiries;
create policy "Admin can update enquiries"
  on public.enquiries for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete enquiries" on public.enquiries;
create policy "Admin can delete enquiries"
  on public.enquiries for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Site Settings
drop policy if exists "Admin can insert site settings" on public.site_settings;
create policy "Admin can insert site settings"
  on public.site_settings for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update site settings" on public.site_settings;
create policy "Admin can update site settings"
  on public.site_settings for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Admin Private Contact Settings
drop policy if exists "Admin can manage private contact settings" on public.admin_contact_settings;
create policy "Admin can manage private contact settings"
  on public.admin_contact_settings for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can insert private contact settings" on public.admin_contact_settings;
create policy "Admin can insert private contact settings"
  on public.admin_contact_settings for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can update private contact settings" on public.admin_contact_settings;
create policy "Admin can update private contact settings"
  on public.admin_contact_settings for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
