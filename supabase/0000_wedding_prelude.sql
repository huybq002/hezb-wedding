-- Run FIRST on a Supabase project that does not already have the main Hezb schema.
-- Idempotent: on the shared Hezb project every statement is a no-op or an identical redefinition.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.admins enable row level security;
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.admins to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'admins' and policyname = 'admins_admin_all') then
    create policy admins_admin_all on public.admins
    for all to authenticated using (public.is_admin()) with check (public.is_admin());
  end if;
end $$;
