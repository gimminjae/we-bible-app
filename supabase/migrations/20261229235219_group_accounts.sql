-- Apply after 20261229053035_church_reading.sql. Only the group-account
-- function can resolve a group login. Existing social identities are untouched.
begin;
set local lock_timeout = '5s';

create table church_reading.group_accounts (
  church_id bigint not null,
  login_name text not null check (login_name ~ '^[a-z0-9가-힣._-]{1,40}$'),
  user_id uuid not null unique,
  -- Digest of a random, single-use activation code. Passwords live only in Auth.
  activation_digest text,
  claim_until timestamptz,
  window_start timestamptz not null default now(),
  attempts int not null default 0,
  primary key (church_id, login_name),
  foreign key (church_id,user_id) references public.church_memberships(church_id,user_id) on delete cascade
);
alter table church_reading.group_accounts enable row level security;
revoke all on church_reading.group_accounts from public, anon, authenticated, wb_reading_runtime;

-- A group identity cannot obtain a second membership via older join/create RPCs.
create function church_reading.check_group_scope() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  uid uuid;
  scope text;
begin
  if tg_table_name = 'church_memberships' then uid := new.user_id;
  else uid := new.requester_user_id; end if;
  select raw_app_meta_data->>'wb_group_id' into scope from auth.users where id = uid;
  if scope is distinct from new.church_id::text or tg_table_name = 'church_join_requests' then
    raise insufficient_privilege using message='group scope mismatch';
  end if;
  return new;
end $$;
revoke all on function church_reading.check_group_scope() from public,anon,authenticated;
create trigger wb_membership_scope before insert or update of user_id,church_id
  on public.church_memberships for each row execute function church_reading.check_group_scope();
create trigger wb_request_scope before insert or update of requester_user_id,church_id
  on public.church_join_requests for each row execute function church_reading.check_group_scope();

-- Called before provisioning and again under a row lock when enrolling.
create function public.wb_group_accounts(g bigint, actor uuid)
returns table(login text, display_name text, pending boolean)
language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.church_memberships
    where church_id=g and user_id=actor and role='super_admin'
      and exists (select 1 from church_reading.group_accounts a
        where a.church_id=g and a.user_id=actor and a.activation_digest is null) for share;
  if not found then raise insufficient_privilege; end if;
  return query select a.login_name, p.display_name, a.activation_digest is not null
    from church_reading.group_accounts a join public.user_profiles p using(user_id)
    where a.church_id=g order by p.display_name, a.login_name;
end $$;

create function public.wb_group_enroll(g bigint, actor uuid, uid uuid, login text, label text, digest text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.church_memberships
    where church_id=g and user_id=actor and role='super_admin'
      and exists (select 1 from church_reading.group_accounts a
        where a.church_id=g and a.user_id=actor and a.activation_digest is null) for share;
  if not found or not exists (
    select 1 from auth.users where id=uid and raw_app_meta_data->>'wb_group_id'=g::text
      and raw_app_meta_data->>'wb_login_name'=login
  ) then raise insufficient_privilege; end if;
  insert into public.user_profiles(user_id,display_name) values(uid,label)
    on conflict(user_id) do update set display_name=excluded.display_name,email=null,show_email=false;
  insert into public.church_memberships(church_id,user_id,role,created_by_user_id)
    values(g,uid,'member',actor);
  insert into church_reading.group_accounts(church_id,user_id,login_name,activation_digest)
    values(g,uid,login,digest);
end $$;

-- Atomic per-account throttle. Unknown IDs, disabled members and exhausted
-- limits are indistinguishable to the caller. No raw credentials in SQL.
create function public.wb_group_attempt(g bigint, login text, digest text, claim boolean)
returns table(uid uuid, address text, pending boolean)
language plpgsql security definer set search_path='' as $$
declare a church_reading.group_accounts;
begin
  update church_reading.group_accounts set
    attempts=case when window_start<=now()-interval '5 minutes' then 1 else attempts+1 end,
    window_start=case when window_start<=now()-interval '5 minutes' then now() else window_start end
  where church_id=g and login_name=login
    and (attempts<10 or window_start<=now()-interval '5 minutes')
  returning * into a;
  if not found or (a.activation_digest is not null and
     (a.activation_digest is distinct from digest or a.claim_until>now())) then return; end if;
  if a.activation_digest is not null and claim then
    update church_reading.group_accounts set claim_until=now()+interval '60 seconds'
      where user_id=a.user_id;
  end if;
  return query select u.id, u.email::text, a.activation_digest is not null from auth.users u
    where u.id=a.user_id and u.raw_app_meta_data->>'wb_group_id'=g::text
      and not exists (select 1 from church_reading.members m
        where m.church_id=g and m.user_id=u.id and not m.active);
end $$;

create function public.wb_group_finish(g bigint, uid uuid, digest text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update church_reading.group_accounts a set attempts=0,window_start=now(),
    activation_digest=null,claim_until=null
  where a.church_id=g and a.user_id=uid and a.activation_digest is not distinct from digest
    and not exists (select 1 from church_reading.members m
        where m.church_id=g and m.user_id=uid and not m.active);
  return found;
end $$;
revoke all on function public.wb_group_accounts(bigint,uuid),public.wb_group_enroll(bigint,uuid,uuid,text,text,text),
  public.wb_group_attempt(bigint,text,text,boolean),public.wb_group_finish(bigint,uuid,text) from public,anon,authenticated;
grant execute on function public.wb_group_accounts(bigint,uuid),public.wb_group_enroll(bigint,uuid,uuid,text,text,text),
  public.wb_group_attempt(bigint,text,text,boolean),public.wb_group_finish(bigint,uuid,text) to service_role;


-- Bootstrap is reserved for an operator, never for a signed-in device.
create function public.wb_reserve_group() returns text language sql security definer set search_path='' as $$
  select nextval(pg_get_serial_sequence('public.churches','id'))::text
$$;
create function public.wb_initialize_group(g bigint, title text, uid uuid, login text, label text, digest text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists (select 1 from auth.users where id=uid and raw_app_meta_data->>'wb_group_id'=g::text
     and raw_app_meta_data->>'wb_login_name'=login) then raise insufficient_privilege; end if;
  insert into public.user_profiles(user_id,display_name) values(uid,label)
    on conflict(user_id) do update set display_name=excluded.display_name,email=null,show_email=false;
  insert into public.churches(id,name,created_by_user_id,super_admin_user_id) values(g,title,uid,uid);
  insert into public.church_memberships(church_id,user_id,role,created_by_user_id)
    values(g,uid,'super_admin',uid);
  insert into church_reading.group_accounts(church_id,user_id,login_name,activation_digest)
    values(g,uid,login,digest);
end $$;
revoke all on function public.wb_reserve_group(),public.wb_initialize_group(bigint,text,uuid,text,text,text)
  from public,anon,authenticated;
grant execute on function public.wb_reserve_group(),public.wb_initialize_group(bigint,text,uuid,text,text,text)
  to service_role;

-- An old social membership does not turn into an active group account.
-- Resolve scope in the database so removal takes effect even for a cached JWT.
create function public.wb_current_group() returns bigint
language sql stable security definer set search_path='' as $$
  select a.church_id from church_reading.group_accounts a
    where a.user_id=auth.uid() and a.activation_digest is null
    and not exists(select 1 from church_reading.members m
      where m.user_id=a.user_id and m.church_id=a.church_id and not m.active)
$$;
revoke all on function public.wb_current_group() from public,anon;
grant execute on function public.wb_current_group() to authenticated;

create policy wb_scope on public.churches as restrictive to authenticated
  using (id=(select public.wb_current_group()));
do $$
declare t text;
begin
  foreach t in array array['teams','church_memberships','church_prayers','church_member_metadata',
                           'church_member_metadata_fields'] loop
    execute format('create policy wb_scope on public.%I as restrictive to authenticated
      using (church_id=(select public.wb_current_group()))',t);
  end loop;
end $$;
create policy wb_scope on public.church_join_requests as restrictive to authenticated using(false);
create policy wb_scope on public.plans as restrictive to authenticated
  using (church_id is null or church_id=(select public.wb_current_group()));
create policy wb_scope on public.plan_progresses as restrictive to authenticated
  using (exists (select 1 from public.plans p where p.id=plan_id));
create policy wb_scope on public.church_prayer_contents as restrictive to authenticated
  using (exists (select 1 from public.church_prayers p where p.id=prayer_id));

revoke execute on function public.create_church(text),public.create_church(text,text)
  from public,anon,authenticated;
revoke insert on public.church_memberships from authenticated;
create or replace function public.can_read_user_profile(p_target_user_id uuid,p_actor_user_id uuid)
returns boolean language sql security definer set search_path='' as $$
  select auth.uid()=p_actor_user_id and (p_target_user_id=p_actor_user_id or exists(
    select 1 from public.church_memberships m
    where m.church_id=public.wb_current_group() and m.user_id=p_target_user_id))
$$;

-- Existing SECURITY DEFINER entry points bypass row policies. Keep the original
-- implementations and argument defaults, but expose only a scope-checked entry.
-- Restrict this to named, single-result RPCs whose first argument is the group.
do $wrap$
declare f record; params text; impl text; guard text; action text;
begin
  for f in
    select n.nspname ns,p.proname fn,p.oid::regprocedure signature,p.proargnames[1] first_arg,
      pg_get_function_arguments(p.oid) args,pg_get_function_result(p.oid) result,
      oidvectortypes(p.proargtypes) types,p.pronargs argc
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where (n.nspname='church_community_private' and p.proname='api')
       or (n.nspname='church_metadata_private' and p.proname in (
        'get_church_member_metadata_fields','create_church_member_metadata_field',
        'update_church_member_metadata_field','get_church_member_metadata',
        'save_church_member_metadata','search_church_members_by_metadata'))
       or (n.nspname='public' and p.proname in ('update_church_info','set_church_image_url',
        'set_team_leader','set_church_member_team','remove_church_member',
        'transfer_church_super_admin','delete_church_as_super_admin'))
  loop
    if f.first_arg='p_team_id' then
      guard:='not exists (select 1 from public.teams where id=$1 and church_id=public.wb_current_group())';
    elsif f.first_arg='p_church_id' then
      guard:='$1 is null or public.wb_current_group() is distinct from $1';
    else raise exception 'Unexpected RPC signature: %',f.signature; end if;
    select string_agg('$'||i,',' order by i) into params from generate_series(1,f.argc) i;
    impl:='_wb_bound_'||f.fn;
    execute format('revoke all on function %s from public,anon,authenticated',f.signature);
    execute format('alter function %s rename to %I',f.signature,impl);
    action:=case when f.result='void' then 'perform' else 'return' end;
    execute format($ddl$
      create function %I.%I(%s) returns %s language plpgsql security definer set search_path='' as $body$
      begin
        if %s then raise insufficient_privilege; end if;
        %s %I.%I(%s);
      end $body$;
    $ddl$,f.ns,f.fn,f.args,f.result,guard,action,f.ns,impl,params);
    execute format('revoke all on function %I.%I(%s) from public,anon',f.ns,f.fn,f.types);
    execute format('grant execute on function %I.%I(%s) to authenticated',f.ns,f.fn,f.types);
  end loop;
end $wrap$;
-- Merge the reader's own chapter activity at display time. An interval's
-- corrections apply to its original read date, never the correction date.
create function public.wb_reading_grass() returns jsonb
language sql stable security definer set search_path='' as $$
  with per_chapter as (
    select e.read_date,e.book_id,ch
    from church_reading.members m
    join church_reading.reading_sheets s on s.church_id=m.church_id and s.member_id=m.id
    join church_reading.reading_events e on e.church_id=s.church_id and e.sheet_id=s.id
    cross join lateral generate_series(e.chapter,e.end_chapter) ch
    where m.user_id=auth.uid() and m.church_id=(select public.wb_current_group())
    group by e.read_date,e.book_id,ch having sum(e.delta)>0
  ), per_book as (
    select read_date as day,book_id as book,array_agg(ch order by ch) as chapters
    from per_chapter group by read_date,book_id
  )
  select coalesce(jsonb_agg(to_jsonb(per_book) order by day,book),'[]'::jsonb) from per_book
$$;
revoke all on function public.wb_reading_grass() from public,anon;
grant execute on function public.wb_reading_grass() to authenticated;
commit;
