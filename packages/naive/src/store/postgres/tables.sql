-- Where a business's records live on Postgres, and who may see and change them.
-- The app signs in as naive_app, which owns nothing here. Every rule below therefore holds even when our own code is wrong.

create table business (id text primary key, name text not null);
create table person (id text primary key, name text not null);

-- Who works in a business, as what, and until when. Leaving, or a change of hands, sets `until`; nothing is deleted.
create table member (
  business text not null references business, person text not null references person, role text not null,
  since timestamptz not null default now(), until timestamptz,
  primary key (business, person, role, since)
);
-- What a role may do with a record type. The type '*' stands for every type.
create table role_right (
  business text not null references business, role text not null, type text not null,
  can text not null check (can in ('read', 'write', 'approve')),
  primary key (business, role, type, can)
);
-- Record types whose every change waits for a person who may approve it.
create table gated (business text not null references business, type text not null, primary key (business, type));
-- A connection: a person's own, or the one their AI uses for them (`via` names it). Only the token's hash is kept.
create table access (token_sha256 text primary key, business text not null references business, person text not null references person, via text);

-- Every version of every record, never changed. The newest one is the record.
create table version (
  business text not null references business, type text not null, id text not null, n int not null check (n > 0),
  value jsonb not null, person text not null references person, via text, approved boolean not null, alone boolean not null default false,
  draft uuid, at timestamptz not null default clock_timestamp(),
  primary key (business, type, id, n)
);
-- What a version was written from: the exact versions its writer read.
create table rests_on (
  business text not null, type text not null, id text not null, n int not null,
  on_type text not null, on_id text not null, on_n int not null,
  primary key (business, type, id, n, on_type, on_id),
  foreign key (business, type, id, n) references version, foreign key (business, on_type, on_id, on_n) references version
);
create index rests_on_back on rests_on (business, on_type, on_id);
create table draft (
  draft uuid primary key default gen_random_uuid(), business text not null references business, type text not null, id text not null, task text,
  base int not null, value jsonb not null, reads jsonb not null, person text not null references person, via text,
  at timestamptz not null default clock_timestamp(),
  verdict text check (verdict in ('yes', 'no')), decided_by text references person, decided_at timestamptz, why text
);
create unique index one_open_draft on draft (business, type, id) where verdict is null;
-- An answer to a question about one version. A newer version has no answer until it is asked again.
create table answer (
  business text not null, task text not null, type text not null, id text not null, n int not null, answer text not null,
  person text not null references person, via text, at timestamptz not null default clock_timestamp(),
  primary key (business, task, type, id, n), foreign key (business, type, id, n) references version
);
-- A task finished for one exact set of inputs. When an input changes, the task is due again.
create table task_done (business text not null references business, task text not null, inputs text not null, person text not null, via text, at timestamptz not null default clock_timestamp(), primary key (business, task, inputs));
-- A document that was sent or signed, word for word, and the versions it was written from.
create table document (
  document uuid primary key default gen_random_uuid(), business text not null references business, title text not null, reader text not null,
  body text not null, sha256 text not null, reads jsonb not null, person text not null references person, via text, at timestamptz not null default clock_timestamp()
);

create function me() returns text language sql stable as $$ select nullif(current_setting('naive.person', true), '') $$;
create function here() returns text language sql stable as $$ select nullif(current_setting('naive.business', true), '') $$;
create function through() returns text language sql stable as $$ select nullif(current_setting('naive.via', true), '') $$;

create function person_can(who text, verb text, kind text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from member m join role_right r on r.business = m.business and r.role = m.role
    where m.business = here() and m.person = who and (m.until is null or m.until > clock_timestamp()) and r.can = verb and r.type in (kind, '*'))
$$;
create function i_can(verb text, kind text) returns boolean language sql stable as $$ select person_can(me(), verb, kind) $$;
-- Locks my place in the business until this change is over, so a right taken away at the same moment is either gone before or kept until after.
create function hold_my_place() returns void language plpgsql security definer set search_path = public as $$
  begin perform 1 from member where business = here() and person = me() for share; end $$;
create function someone_else_approves(kind text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from member m where m.business = here() and m.person <> me() and person_can(m.person, 'approve', kind))
$$;
create function newest(kind text, rid text) returns int language sql stable security definer set search_path = public as $$
  select coalesce(max(n), 0) from version where business = here() and type = kind and id = rid
$$;
create function newest_is_approved(kind text, rid text) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select approved from version where business = here() and type = kind and id = rid order by n desc limit 1), false)
$$;
create function needs_approval(kind text, rid text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from gated where business = here() and type = kind) or newest_is_approved(kind, rid)
$$;
create function draft_allows(d uuid, kind text, rid text, v jsonb, at_n int) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from draft where draft = d and business = here() and type = kind and id = rid and value = v and base = at_n - 1 and verdict = 'yes' and decided_by = me())
$$;

-- Why a record may no longer hold: every record beneath it, however far down, that has changed since it was read.
create function shaken(kind text, rid text) returns table (type text, id text, was int, is_now int, steps int) language sql stable security definer set search_path = public as $$
  with recursive walk as (
    select r.on_type, r.on_id, r.on_n, 1 as steps from rests_on r where r.business = here() and r.type = kind and r.id = rid and r.n = newest(kind, rid)
    union
    select r.on_type, r.on_id, r.on_n, w.steps + 1 from walk w join rests_on r on r.business = here() and r.type = w.on_type and r.id = w.on_id and r.n = newest(w.on_type, w.on_id)
    where w.steps < 50
  )
  select case when i_can('read', w.on_type) then w.on_type end, case when i_can('read', w.on_type) then w.on_id end, w.on_n, newest(w.on_type, w.on_id), min(w.steps)
  from walk w where newest(w.on_type, w.on_id) > w.on_n group by 1, 2, 3, 4 order by 5, 1, 2
$$;
create function connect(sha text) returns table (business text, person text, via text) language sql stable security definer set search_path = public as $$
  select a.business, a.person, a.via from access a where a.token_sha256 = sha
$$;

alter table business enable row level security;   create policy see on business for select using (id = here() and exists (select 1 from member m where m.business = id and m.person = me()));
alter table member enable row level security;     create policy see on member for select using (business = here() and (person = me() or i_can('read', '*')));
alter table role_right enable row level security; create policy see on role_right for select using (business = here());
alter table gated enable row level security;      create policy see on gated for select using (business = here());
alter table access enable row level security;
alter table version enable row level security;
create policy see on version for select using (business = here() and i_can('read', type));
create policy save on version for insert with check (business = here() and person = me() and via is not distinct from through() and n = newest(type, id) + 1 and (
  (not approved and i_can('write', type) and not needs_approval(type, id))
  or (approved and through() is null and i_can('approve', type) and (draft_allows(draft, type, id, value, n) or (draft is null and alone and not someone_else_approves(type))))));
alter table rests_on enable row level security;
create policy see on rests_on for select using (business = here() and i_can('read', type) and i_can('read', on_type));
create policy save on rests_on for insert with check (business = here() and i_can('read', on_type) and exists (select 1 from version v where v.business = rests_on.business and v.type = rests_on.type and v.id = rests_on.id and v.n = rests_on.n and v.person = me()));
alter table draft enable row level security;
create policy see on draft for select using (business = here() and i_can('read', type));
create policy save on draft for insert with check (business = here() and person = me() and via is not distinct from through() and verdict is null and i_can('write', type));
create policy decide on draft for update using (business = here() and verdict is null and through() is null and i_can('approve', type))
  with check (decided_by = me() and verdict is not null and (via is not null or person <> me() or not someone_else_approves(type)));
alter table answer enable row level security;
create policy see on answer for select using (business = here() and i_can('read', type));
create policy save on answer for insert with check (business = here() and person = me() and via is not distinct from through() and i_can('write', type));
alter table task_done enable row level security;
create policy see on task_done for select using (business = here());
create policy save on task_done for insert with check (business = here() and person = me() and via is not distinct from through());
alter table document enable row level security;
create policy see on document for select using (business = here() and (person = me() or not exists (select 1 from jsonb_array_elements(reads) x where not i_can('read', x ->> 'type'))));
create policy save on document for insert with check (business = here() and person = me() and via is not distinct from through());

grant select on business, person, member, role_right, gated, version, rests_on, draft, answer, task_done, document to naive_app;
grant insert on version, rests_on, draft, answer, task_done, document to naive_app;
grant update (verdict, decided_by, decided_at, why) on draft to naive_app;
