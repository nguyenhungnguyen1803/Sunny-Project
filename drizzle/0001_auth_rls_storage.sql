-- Supabase-specific setup: profile trigger, RLS, Storage buckets, Realtime.
--
-- Access model:
-- * The Next.js server talks to Postgres through Drizzle as the owner role,
--   which bypasses RLS. Business rules + role checks live in TS (lib/auth.ts).
-- * The browser (supabase-js with the publishable key) may only:
--     - read the public catalog,
--     - read its own profile and notifications (Realtime),
--     - upload images into its own folder in Storage.
--   Everything else is denied by RLS because no policy grants it.

-- =========================================================================
-- 1. Auto-create a profile when someone signs up (email or Google)
--    Replaces AuthService.register + CustomOAuth2UserService.
-- =========================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'given_name'),
    coalesce(new.raw_user_meta_data ->> 'last_name', new.raw_user_meta_data ->> 'family_name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
--> statement-breakpoint
drop trigger if exists on_auth_user_created on auth.users;
--> statement-breakpoint
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
--> statement-breakpoint

-- Keep profiles.email in sync when the user changes it in Supabase Auth.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email, updated_at = now() where id = new.id;
  return new;
end;
$$;
--> statement-breakpoint
drop trigger if exists on_auth_user_email_changed on auth.users;
--> statement-breakpoint
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();
--> statement-breakpoint

-- =========================================================================
-- 2. Role helper for policies
-- =========================================================================
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('ADMIN', 'STAFF') and is_active
  );
$$;
--> statement-breakpoint

-- =========================================================================
-- 3. Enable RLS on every table in public (deny by default)
-- =========================================================================
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;
--> statement-breakpoint

-- Public catalog (read-only)
create policy "catalog: read active categories" on public.categories
  for select to anon, authenticated using (is_active);
--> statement-breakpoint
create policy "catalog: read active products" on public.products
  for select to anon, authenticated using (is_active);
--> statement-breakpoint
create policy "catalog: read active variants" on public.product_variants
  for select to anon, authenticated using (is_active);
--> statement-breakpoint
create policy "catalog: read product images" on public.product_images
  for select to anon, authenticated using (true);
--> statement-breakpoint
create policy "catalog: read category assignments" on public.product_category_assignment
  for select to anon, authenticated using (true);
--> statement-breakpoint
create policy "catalog: read visible reviews" on public.reviews
  for select to anon, authenticated using (is_active);
--> statement-breakpoint
create policy "catalog: read review images" on public.review_images
  for select to anon, authenticated using (true);
--> statement-breakpoint

-- Own rows
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
--> statement-breakpoint
create policy "notifications: read own" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
--> statement-breakpoint

-- =========================================================================
-- 4. Realtime for notifications (replaces polling NotificationController)
-- =========================================================================
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.notifications;
  end if;
exception when duplicate_object then null;
end $$;
--> statement-breakpoint

-- =========================================================================
-- 5. Storage buckets
--    products, reviews, avatars: public read. returns: private (evidence photos).
--    Users upload into a folder named after their user id: <uid>/<file>.
-- =========================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true,  5242880, array['image/jpeg','image/png','image/webp']),
  ('reviews',  'reviews',  true,  5242880, array['image/jpeg','image/png','image/webp']),
  ('avatars',  'avatars',  true,  2097152, array['image/jpeg','image/png','image/webp']),
  ('returns',  'returns',  false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
--> statement-breakpoint

create policy "storage: staff manage product images" on storage.objects
  for all to authenticated
  using (bucket_id = 'products' and public.is_staff())
  with check (bucket_id = 'products' and public.is_staff());
--> statement-breakpoint
create policy "storage: users upload to own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('reviews', 'avatars', 'returns')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
--> statement-breakpoint
create policy "storage: users manage own files" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('reviews', 'avatars', 'returns')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
--> statement-breakpoint
create policy "storage: users delete own files" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('reviews', 'avatars', 'returns')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
--> statement-breakpoint
create policy "storage: read own or staff return photos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'returns'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_staff())
  );
