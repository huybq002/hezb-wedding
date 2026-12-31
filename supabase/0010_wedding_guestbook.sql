-- Shared demo-template guestbook. Only approved public wishes are readable.
begin;
create table if not exists public.wedding_wishes (
 id uuid primary key default gen_random_uuid(),
 template_id uuid not null references public.wedding_templates(id) on delete cascade,
 name text not null check (char_length(btrim(name)) between 1 and 60),
 message text not null check (char_length(btrim(message)) between 2 and 500),
 status text not null default 'pending' check (status in ('pending','approved','hidden')),
 created_at timestamptz not null default now(),
 constraint wedding_wishes_no_private_or_spam check (
   (name || ' ' || message) !~* '(https?://|www\.|[[:alnum:]_.+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}|[0-9][ .()-]*[0-9][ .()-]*[0-9][ .()-]*[0-9][ .()-]*[0-9][ .()-]*[0-9][ .()-]*[0-9]|<[^>]*>)'
 )
);
create index if not exists wedding_wishes_template_status_idx on public.wedding_wishes(template_id,status,created_at desc);
alter table public.wedding_wishes enable row level security;
revoke all on table public.wedding_wishes from anon, authenticated;
grant select (id,template_id,name,message,status,created_at) on public.wedding_wishes to anon;
grant insert (template_id,name,message) on public.wedding_wishes to anon;
grant select,insert,update,delete on public.wedding_wishes to authenticated;
drop policy if exists wedding_wishes_public_read on public.wedding_wishes;
create policy wedding_wishes_public_read on public.wedding_wishes for select to anon,authenticated
using (status='approved' and exists(select 1 from public.wedding_templates t where t.id=template_id and t.is_published));
drop policy if exists wedding_wishes_public_insert on public.wedding_wishes;
create policy wedding_wishes_public_insert on public.wedding_wishes for insert to anon
with check (status='pending' and exists(select 1 from public.wedding_templates t where t.id=template_id and t.is_published));
drop policy if exists wedding_wishes_admin on public.wedding_wishes;
create policy wedding_wishes_admin on public.wedding_wishes for all to authenticated using(public.is_admin()) with check(public.is_admin());
commit;
