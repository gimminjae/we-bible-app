-- Website CMS only. Existing app tables and app-user grants are unchanged.
create table public.marketing_pages (
  slug text primary key check (slug in ('home','bible','meditation','prayer','reading-plans','church','faq'))
);
insert into public.marketing_pages(slug) values ('home'),('bible'),('meditation'),('prayer'),('reading-plans'),('church'),('faq');
create table public.marketing_page_translations (
  slug text not null references public.marketing_pages(slug),
  locale text not null check (locale in ('ko','en')),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (published is null or jsonb_typeof(published) = 'object'),
  version integer not null default 1 check(version>0),
  sort_order integer not null default 0 check(sort_order between 0 and 100),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  primary key (slug,locale)
);
create table public.marketing_settings (
  id integer primary key check(id=1),
  content jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);
insert into public.marketing_settings(id,content) values (1,'{"appStoreUrl":"","playStoreUrl":"","contactEmail":"","privacyUrl":"","termsUrl":""}');
create table public.marketing_assets (
  id uuid primary key default gen_random_uuid(),
  object_path text unique not null,
  public_url text not null,
  mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
  width integer not null check(width>0 and width<=6000),
  height integer not null check(height>0 and height<=6000),
  created_at timestamptz not null default now()
);
create table public.marketing_admin_sessions (
  token_hash text primary key check(token_hash ~ '^[a-f0-9]{64}$'),
  credential_version text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index marketing_admin_sessions_expiry_idx on public.marketing_admin_sessions(expires_at);
create table public.marketing_login_attempts (
  bucket text primary key,
  attempts integer not null default 0,
  window_start timestamptz not null default now()
);
-- No public RLS policies: this CMS is only reachable through the website server.
-- Explicit revocations also protect projects that auto-grant new public objects.
alter table public.marketing_pages enable row level security;
alter table public.marketing_page_translations enable row level security;
alter table public.marketing_settings enable row level security;
alter table public.marketing_assets enable row level security;
alter table public.marketing_admin_sessions enable row level security;
alter table public.marketing_login_attempts enable row level security;
revoke all on public.marketing_pages,public.marketing_page_translations,public.marketing_settings,public.marketing_assets,public.marketing_admin_sessions,public.marketing_login_attempts from public,anon,authenticated;
grant select,insert,update,delete on public.marketing_pages,public.marketing_page_translations,public.marketing_settings,public.marketing_assets,public.marketing_admin_sessions,public.marketing_login_attempts to service_role;

create function public.marketing_reserve_login() returns boolean
language plpgsql security invoker set search_path='' as $$
declare v_attempts integer;
begin
  insert into public.marketing_login_attempts as a(bucket,attempts,window_start)
  values ('global',1,now())
  on conflict(bucket) do update set
    attempts=case when a.window_start < now()-interval '15 minutes' then 1 else least(a.attempts+1,31) end,
    window_start=case when a.window_start < now()-interval '15 minutes' then now() else a.window_start end
  returning attempts into v_attempts;
  delete from public.marketing_admin_sessions where expires_at<now();
  return v_attempts<=30;
end $$;
revoke all on function public.marketing_reserve_login() from public,anon,authenticated;
grant execute on function public.marketing_reserve_login() to service_role;

create function public.marketing_save_page(p_slug text,p_locale text,p_content jsonb,p_version integer,p_operation text,p_sort_order integer)
returns integer language plpgsql security invoker set search_path='' as $$
declare v_version integer;
begin
  if p_operation not in ('save','publish','unpublish') then raise exception 'invalid operation'; end if;
  update public.marketing_page_translations set
    draft=p_content,
    published=case when p_operation='publish' then p_content when p_operation='unpublish' then null else published end,
    published_at=case when p_operation in ('publish','unpublish') then now() else published_at end,
    sort_order=p_sort_order,version=version+1,updated_at=now()
  where slug=p_slug and locale=p_locale and version=p_version
  returning version into v_version;
  if v_version is null then raise exception 'content version conflict' using errcode='40001'; end if;
  return v_version;
end $$;
revoke all on function public.marketing_save_page(text,text,jsonb,integer,text,integer) from public,anon,authenticated;
grant execute on function public.marketing_save_page(text,text,jsonb,integer,text,integer) to service_role;

-- Public promotional images only. Do not reuse private community attachments.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('marketing-assets','marketing-assets',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
