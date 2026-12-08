-- Hezb Wedding schema. Apply with Supabase CLI; do not edit after it is applied.
-- Text fields that are shown to visitors are jsonb of the form {"vi": "...", "en": "..."}.

create table public.wedding_settings (
  id integer primary key default 1 check (id = 1),
  theme jsonb not null default '{}'::jsonb,
  hero_image_url text not null default '',
  zalo_url text not null default '',
  phone text not null default '',
  show_zalo boolean not null default true,
  show_phone boolean not null default true,
  hearts_enabled boolean not null default true,
  envelope_enabled boolean not null default true,
  seo_title jsonb not null default '{"vi":"","en":""}'::jsonb,
  seo_description jsonb not null default '{"vi":"","en":""}'::jsonb,
  copyright jsonb not null default '{"vi":"","en":""}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.wedding_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name jsonb not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.wedding_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name jsonb not null,
  category_id uuid references public.wedding_categories(id) on delete set null,
  color_label text not null default '',
  tags text[] not null default '{}',
  html_portrait text,
  html_landscape text,
  thumbnail_url text not null default '',
  likes integer not null default 0 check (likes >= 0),
  views integer not null default 0 check (views >= 0),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint wedding_templates_has_html check (html_portrait is not null or html_landscape is not null),
  constraint wedding_templates_portrait_size check (html_portrait is null or length(html_portrait) <= 512000),
  constraint wedding_templates_landscape_size check (html_landscape is null or length(html_landscape) <= 512000)
);

create table public.wedding_sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_]+$'),
  kind text not null check (kind in ('hero','products','popular_templates','steps','why','plans','faq','cta')),
  enabled boolean not null default true,
  sort_order integer not null default 0,
  eyebrow jsonb not null default '{"vi":"","en":""}'::jsonb,
  title jsonb not null default '{"vi":"","en":""}'::jsonb,
  subtitle jsonb not null default '{"vi":"","en":""}'::jsonb
);

create table public.wedding_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.wedding_sections(id) on delete cascade,
  kind text not null check (kind in ('hero_point','product','step','why','rsvp_row','testimonial','faq','plan')),
  sort_order integer not null default 0,
  payload jsonb not null default '{}'::jsonb,
  is_published boolean not null default true
);
create index wedding_items_section_idx on public.wedding_items (section_id, sort_order);

create table public.wedding_nav_links (
  id uuid primary key default gen_random_uuid(),
  grp text not null check (grp in ('header','footer_explore','footer_support','footer_occasions')),
  label jsonb not null,
  href text not null,
  sort_order integer not null default 0,
  enabled boolean not null default true
);

create table public.wedding_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  contact text not null check (length(trim(contact)) between 6 and 200),
  wedding_date date,
  message text check (message is null or length(message) <= 2000),
  template_id uuid references public.wedding_templates(id) on delete set null,
  utm_source text check (utm_source is null or length(utm_source) <= 200),
  utm_medium text check (utm_medium is null or length(utm_medium) <= 200),
  utm_campaign text check (utm_campaign is null or length(utm_campaign) <= 200),
  locale text not null default 'vi' check (locale in ('vi','en')),
  status text not null default 'new' check (status in ('new','contacted','won','lost')),
  admin_note text not null default '' check (length(admin_note) <= 4000),
  created_at timestamptz not null default timezone('utc', now())
);
create index wedding_leads_created_idx on public.wedding_leads (created_at desc);

create trigger wedding_settings_set_updated_at before update on public.wedding_settings
for each row execute function public.set_updated_at();
create trigger wedding_templates_set_updated_at before update on public.wedding_templates
for each row execute function public.set_updated_at();

alter table public.wedding_settings enable row level security;
alter table public.wedding_categories enable row level security;
alter table public.wedding_templates enable row level security;
alter table public.wedding_sections enable row level security;
alter table public.wedding_items enable row level security;
alter table public.wedding_nav_links enable row level security;
alter table public.wedding_leads enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.wedding_settings, public.wedding_categories, public.wedding_templates,
  public.wedding_sections, public.wedding_items, public.wedding_nav_links to anon, authenticated;
grant insert on public.wedding_leads to anon, authenticated;
grant select, insert, update, delete on public.wedding_settings, public.wedding_categories,
  public.wedding_templates, public.wedding_sections, public.wedding_items, public.wedding_nav_links,
  public.wedding_leads to authenticated;

create policy wedding_settings_public_read on public.wedding_settings
for select to anon, authenticated using (true);
create policy wedding_categories_public_read on public.wedding_categories
for select to anon, authenticated using (true);
create policy wedding_templates_public_read on public.wedding_templates
for select to anon, authenticated using (is_published = true);
create policy wedding_sections_public_read on public.wedding_sections
for select to anon, authenticated using (enabled = true);
create policy wedding_items_public_read on public.wedding_items
for select to anon, authenticated using (is_published = true);
create policy wedding_nav_links_public_read on public.wedding_nav_links
for select to anon, authenticated using (enabled = true);

create policy wedding_leads_public_insert on public.wedding_leads
for insert to anon, authenticated with check (status = 'new');

create policy wedding_settings_admin_all on public.wedding_settings
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wedding_categories_admin_all on public.wedding_categories
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wedding_templates_admin_all on public.wedding_templates
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wedding_sections_admin_all on public.wedding_sections
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wedding_items_admin_all on public.wedding_items
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wedding_nav_links_admin_all on public.wedding_nav_links
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wedding_leads_admin_all on public.wedding_leads
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Counters: visitors cannot update rows, so these narrow functions are the only write path.
create or replace function public.wedding_track_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.wedding_templates set views = views + 1 where slug = p_slug and is_published = true;
$$;

create or replace function public.wedding_toggle_like(p_slug text, p_delta integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not (p_delta in (-1, 1)) then
    raise exception 'p_delta must be -1 or 1';
  end if;
  update public.wedding_templates set likes = greatest(likes + p_delta, 0)
  where slug = p_slug and is_published = true;
end;
$$;

revoke all on function public.wedding_track_view(text) from public;
revoke all on function public.wedding_toggle_like(text, integer) from public;
grant execute on function public.wedding_track_view(text) to anon, authenticated;
grant execute on function public.wedding_toggle_like(text, integer) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wedding-media', 'wedding-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy wedding_media_public_read on storage.objects
for select to anon, authenticated using (bucket_id = 'wedding-media');
create policy wedding_media_admin_insert on storage.objects
for insert to authenticated with check (bucket_id = 'wedding-media' and public.is_admin());
create policy wedding_media_admin_update on storage.objects
for update to authenticated using (bucket_id = 'wedding-media' and public.is_admin()) with check (bucket_id = 'wedding-media' and public.is_admin());
create policy wedding_media_admin_delete on storage.objects
for delete to authenticated using (bucket_id = 'wedding-media' and public.is_admin());
