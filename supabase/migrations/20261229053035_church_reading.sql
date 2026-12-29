-- Manual release only. Existing public tables are read, never rewritten.
-- Run once as postgres after the church membership / teams migrations.
begin;
set local lock_timeout = '5s';
create role wb_reading_runtime nologin nosuperuser nobypassrls;
grant wb_reading_runtime to postgres;
create schema church_reading;
revoke all on schema church_reading from public, anon, authenticated;
grant usage on schema church_reading to wb_reading_runtime;
set local search_path=church_reading,pg_catalog;
create function cid() returns bigint language sql stable set search_path='' as $$
  select nullif(current_setting('wb.church_id', true),'')::bigint
$$;

create table departments (
  church_id bigint not null default cid() references public.churches(id) on delete cascade,
  id uuid not null default gen_random_uuid(), team_id bigint,
  name text not null, custom_name boolean not null default false,
  color text not null default '#0e756a' check (color ~ '^#[0-9a-fA-F]{6}$'),
  photo text, active boolean not null default true,
  primary key(church_id,id), unique(church_id,team_id)
);
create unique index manual_dept on departments(church_id,name) where team_id is null;
create table members (
  church_id bigint not null default cid(), id uuid not null default gen_random_uuid(),
  user_id uuid not null, name text not null, alias text, photo text,
  department_id uuid, manual_department boolean not null default false,
  assigned_editor boolean not null default false, assigned_admin boolean not null default false,
  enabled boolean not null default true,
  church_role text not null, team_leader boolean not null default false,
  active boolean generated always as (enabled or church_role='super_admin') stored,
  admin boolean generated always as (assigned_admin or church_role in ('super_admin','deputy_admin')) stored,
  primary key(church_id,id), unique(church_id,user_id),
  foreign key(church_id,user_id) references public.church_memberships(church_id,user_id) on delete cascade,
  foreign key(church_id,department_id) references departments
);
create index members_department on members(church_id,department_id);
create table member_access (
  church_id bigint not null default cid(), member_id uuid not null,
  reading text not null check (reading in ('role','none','department','all')),
  statistics text not null check (statistics in ('role','none','department','all')),
  teams text not null check (teams in ('role','none','all')),
  comments text not null check (comments in ('role','none','all')),
  version uuid not null default gen_random_uuid(),
  primary key(church_id,member_id), foreign key(church_id,member_id) references members on delete cascade
);
create table reading_years (
  church_id bigint not null default cid() references public.churches on delete cascade,
  year int not null check(year between 2000 and 2100), closed boolean not null default false,
  changed_at timestamptz not null default now(), primary key(church_id,year)
);
create table reading_plans (
  church_id bigint not null default cid(), year int not null, department_id uuid,
  title text not null, days jsonb not null check(jsonb_typeof(days)='object'),
  version uuid not null default gen_random_uuid(), updated_by uuid, updated_at timestamptz default now(),
  unique nulls not distinct(church_id,year,department_id),
  foreign key(church_id,year) references reading_years on delete cascade,
  foreign key(church_id,department_id) references departments on delete cascade
);
create table member_reading_years (
  church_id bigint not null default cid(), member_id uuid not null, year int not null,
  included boolean not null default true, ranking_department_id uuid, exclusion_reason text,
  primary key(church_id,member_id,year),
  foreign key(church_id,member_id) references members on delete cascade,
  foreign key(church_id,ranking_department_id) references departments on delete cascade,
  foreign key(church_id,year) references reading_years on delete cascade
);
create table monthly_readers (
  church_id bigint not null default cid(), member_id uuid not null,
  period date not null, department_id uuid, included boolean not null,
  total bigint not null default 0 check(total>=0),
  primary key(church_id,member_id,period),
  foreign key(church_id,member_id) references members on delete cascade,
  foreign key(church_id,department_id) references departments on delete cascade
);
create index monthly_department on monthly_readers(church_id,period,department_id) where included;
create function assign_months() returns trigger language plpgsql set search_path=church_reading,pg_catalog as $$
begin
  if tg_op='INSERT' then
    insert into monthly_readers(church_id,period,member_id,department_id,included)
    select new.church_id,make_date(new.year,n,1),new.member_id,new.ranking_department_id,new.included
    from generate_series(1,12) n;
  else
    update monthly_readers r set included=new.included,
      department_id=case when r.period>date_trunc('month',now() at time zone 'Asia/Seoul')::date
        then new.ranking_department_id else r.department_id end
    where r.church_id=new.church_id and r.member_id=new.member_id
      and r.period between make_date(new.year,1,1) and make_date(new.year,12,1);
  end if;
  return null;
end $$;
create trigger assign_reader_months after insert or update of included,ranking_department_id
  on member_reading_years for each row execute function assign_months();
create function move_reader() returns trigger language plpgsql set search_path=church_reading,pg_catalog as $$
begin
  update member_reading_years p set ranking_department_id=new.department_id
  from reading_years y where y.church_id=new.church_id and p.church_id=y.church_id and y.year=p.year
    and not y.closed and p.member_id=new.id;
  return null;
end $$;
create trigger transfer after update of department_id on members for each row
  when (old.department_id is distinct from new.department_id) execute function move_reader();

create table reading_sheets (
  church_id bigint not null default cid(), id uuid not null default gen_random_uuid(),
  member_id uuid not null, year int not null, name text not null, archived boolean not null default false,
  created_at timestamptz not null default now(), primary key(church_id,id),
  unique(church_id,id,year), unique(church_id,member_id,year,name),
  foreign key(church_id,member_id,year) references member_reading_years on delete cascade
);
create table mutation_requests (
  church_id bigint not null default cid(), id uuid not null default gen_random_uuid(),
  actor uuid not null, request_id uuid not null, payload_hash text not null, result jsonb,
  primary key(church_id,id), unique(church_id,actor,request_id),
  foreign key(church_id,actor) references members on delete cascade
);
-- Store each interval once. Corrections append a negative interval with its original date.
create table reading_events (
  church_id bigint not null default cid(), id uuid not null default gen_random_uuid(),
  sheet_id uuid not null, year int not null, book_id int not null check(book_id between 1 and 66),
  chapter int not null check(chapter>=1),
  end_chapter int not null check(end_chapter>=chapter and end_chapter<=(array[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22])[book_id]),
  delta int not null check(delta<>0), read_date date not null check(extract(year from read_date)=year),
  recorded_by uuid not null, created_at timestamptz not null default now(),
  mutation_id uuid not null, item_index int not null,
  primary key(church_id,id), unique(church_id,mutation_id,item_index),
  foreign key(church_id,sheet_id,year) references reading_sheets(church_id,id,year) on delete cascade
);
create index reading_recent on reading_events(church_id,sheet_id,read_date desc,created_at desc);
create index reading_book on reading_events(church_id,sheet_id,book_id,chapter);
create table reading_chapter_counts (
  church_id bigint not null default cid(), sheet_id uuid not null, book_id int not null,
  chapter int not null, times bigint not null,
  primary key(church_id,sheet_id,book_id,chapter),
  foreign key(church_id,sheet_id) references reading_sheets on delete cascade
);
create function apply_intervals() returns trigger language plpgsql set search_path=church_reading,pg_catalog as $$
begin
  insert into reading_chapter_counts(church_id,sheet_id,book_id,chapter,times)
  select e.church_id,e.sheet_id,e.book_id,n,sum(e.delta)
    from fresh e cross join lateral generate_series(e.chapter,e.end_chapter) n
    group by e.church_id,e.sheet_id,e.book_id,n order by e.sheet_id,e.book_id,n
  on conflict(church_id,sheet_id,book_id,chapter)
    do update set times=reading_chapter_counts.times+excluded.times;
  if exists(select 1 from reading_chapter_counts c where c.times<0 and c.sheet_id in (select sheet_id from fresh)) then
    raise exception 'invalid reading balance';
  end if;
  delete from reading_chapter_counts where times=0 and sheet_id in (select sheet_id from fresh);
  update monthly_readers r set total=r.total+a.n from (
    select s.church_id,s.member_id,date_trunc('month',e.read_date::timestamp)::date period,
      sum((e.end_chapter-e.chapter+1)::bigint*e.delta) n
    from fresh e join reading_sheets s on s.church_id=e.church_id and s.id=e.sheet_id
    group by s.church_id,s.member_id,period
  ) a where r.church_id=a.church_id and r.member_id=a.member_id and r.period=a.period;
  return null;
end $$;
create trigger aggregate_intervals after insert on reading_events referencing new table as fresh
  for each statement execute function apply_intervals();
create view member_reading_totals with (security_invoker=true) as
  select church_id,member_id,year,count(*)::int count,sum(times) total,
    count(*) filter(where book_id<=39)::int ot,case when count(*)=1189 then min(times) else 0 end rounds
  from (select s.church_id,s.member_id,s.year,c.book_id,c.chapter,sum(c.times) times
    from reading_sheets s join reading_chapter_counts c on c.church_id=s.church_id and c.sheet_id=s.id
    group by s.church_id,s.member_id,s.year,c.book_id,c.chapter) counts group by church_id,member_id,year;

create table mission_comments (
  church_id bigint not null default cid(), id uuid not null default gen_random_uuid(),
  author_id uuid not null, mission_date date not null, passage text not null,
  body text not null check(length(btrim(body)) between 1 and 2000), created_at timestamptz not null default now(),
  primary key(church_id,id), foreign key(church_id,author_id) references members on delete cascade
);
create index mission_thread on mission_comments(church_id,mission_date,created_at desc,id);
create index mission_authors on mission_comments(church_id,author_id);
create table member_avatars (
  church_id bigint not null default cid(), member_id uuid not null, look jsonb not null, visible boolean not null,
  version uuid not null default gen_random_uuid(), updated_at timestamptz not null default now(),
  primary key(church_id,member_id), foreign key(church_id,member_id) references members on delete cascade
);
create table avatar_purchases (
  church_id bigint not null default cid(), member_id uuid not null, item_id text not null, cost int not null check(cost>0),
  purchased_at timestamptz not null default now(), revoked_at timestamptz, primary key(church_id,member_id,item_id),
  foreign key(church_id,member_id) references members on delete cascade
);
create table audit_logs (
  church_id bigint not null default cid(), id bigint generated always as identity,
  actor uuid not null, target uuid, department_id uuid, action text not null, reason text,
  detail jsonb not null, created_at timestamptz not null default now(), primary key(church_id,id),
  foreign key(church_id) references public.churches on delete cascade,
  foreign key(church_id,target) references members on delete cascade
);
create index audit_by_target on audit_logs(church_id,target,id desc);


-- Called only by the Edge Function with the user ID verified by Supabase Auth.
-- Do not grant this function to PostgREST roles.
create function refresh_members(actor uuid) returns uuid language plpgsql security definer
set search_path=church_reading,pg_catalog as $$
declare
  church bigint:=cid();
  reader uuid;
begin
  perform 1 from public.church_memberships h
    where h.church_id=church and h.user_id=actor for share;
  if not found then raise exception 'membership required' using errcode='42501'; end if;

  insert into departments(team_id,name,color)
    select t.id,coalesce(nullif(trim(t.name),''),'팀 '||t.id),
      (array['#0e756a','#5477b7','#a35d59','#8357ab','#a67423'])[1+mod(t.id,5)::int]
    from public.teams t where t.church_id=church
      and not exists(select from departments d where d.church_id=church and d.team_id=t.id)
    order by t.id on conflict(church_id,team_id) do nothing;
  update departments d set name=t.name from public.teams t
    where d.church_id=church and t.church_id=church and d.team_id=t.id and not d.custom_name
    and t.name is not null and trim(t.name)<>'' and d.name<>t.name;
  update departments d set active=false where d.church_id=church and d.active and d.team_id is not null
    and not exists(select from public.teams t where t.church_id=church and t.id=d.team_id);

  with source as (
    select h.user_id,coalesce(nullif(btrim(p.display_name),''),'회원') display,
      coalesce(h.role::text,'member') role,d.id dept,
      coalesce(t.leader_user_id=h.user_id,false) leader
    from public.church_memberships h left join public.user_profiles p on p.user_id=h.user_id
    left join public.teams t on t.id=h.team_id and t.church_id=h.church_id
    left join departments d on d.team_id=t.id and d.church_id=church and d.active
    where h.church_id=church
  )
  insert into members(user_id,name,church_role,department_id,team_leader)
    select v.user_id,v.display,v.role,v.dept,v.leader from source v
    left join members m on m.church_id=church and m.user_id=v.user_id
    where m.id is null or m.name<>v.display or m.church_role<>v.role or
      (not m.manual_department and (m.department_id is distinct from v.dept or m.team_leader<>v.leader))
    order by v.user_id
    on conflict(church_id,user_id) do update set
      name=excluded.name,church_role=excluded.church_role,
      department_id=case when members.manual_department then members.department_id else excluded.department_id end,
      team_leader=not members.manual_department and excluded.team_leader,
      assigned_editor=members.assigned_editor and
        (members.manual_department or members.department_id is not distinct from excluded.department_id);
  select id into reader from members where church_id=church and user_id=actor and active;
  if reader is null then raise exception 'access disabled' using errcode='42501'; end if;
  insert into reading_years(year) values (extract(year from now() at time zone 'Asia/Seoul')::int)
    on conflict do nothing;
  with enrolled as (
    insert into member_reading_years(member_id,year,ranking_department_id)
    select m.id,y.year,m.department_id from members m join reading_years y using(church_id)
      where m.church_id=church and m.active and not y.closed
      and not exists(select 1 from member_reading_years p where p.church_id=church and p.member_id=m.id and p.year=y.year)
      order by m.id,y.year on conflict do nothing returning member_id,year
  )
  insert into reading_sheets(member_id,year,name) select member_id,year,'성경 일독' from enrolled;
  return reader;
end $$;

do $$
declare t text;
begin
  foreach t in array array['departments','members','member_access','reading_years','reading_plans',
    'member_reading_years','monthly_readers','reading_sheets','mutation_requests','reading_events',
    'reading_chapter_counts','mission_comments','member_avatars','avatar_purchases','audit_logs']
  loop
    execute format('alter table church_reading.%I enable row level security',t);
    execute format('create policy own_church on church_reading.%I to wb_reading_runtime using (church_id=(select church_reading.cid())) with check (church_id=(select church_reading.cid()))',t);
  end loop;
end $$;
revoke all on all tables in schema church_reading from public,anon,authenticated;
revoke all on all functions in schema church_reading from public,anon,authenticated;
grant execute on function cid(),refresh_members(uuid) to wb_reading_runtime;
grant select on all tables in schema church_reading to wb_reading_runtime;
grant insert,update on departments,member_access,reading_years,reading_plans,member_reading_years,
  monthly_readers,reading_sheets,mutation_requests,reading_chapter_counts,member_avatars,avatar_purchases to wb_reading_runtime;
grant update(alias,department_id,manual_department,assigned_editor,assigned_admin,enabled,photo,team_leader) on members to wb_reading_runtime;
grant insert on mission_comments,reading_events,audit_logs to wb_reading_runtime;
grant delete on mission_comments,reading_plans,reading_chapter_counts to wb_reading_runtime;
commit;
