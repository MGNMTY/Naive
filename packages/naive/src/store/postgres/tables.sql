-- Where a business's records live on Postgres, and who may see and change them.
-- The app connects as naive_app, which owns nothing here, and says who is asking with that person's key (`sign_in`).
-- It cannot write a record, a draft or a decision itself: it calls `change` and `decide`, below. Every rule therefore
-- holds even when our own code is wrong. Proved by attack in ./rights-test.ts.
-- One thing row security cannot hide: whoever may send any SQL can ask Postgres how many rows a plan threw away
-- (EXPLAIN ANALYZE), or how big a table is. So naive_app's password stays with our server and is never given to an AI.

-- `rights` goes up with every change to who may do what here. Whoever acts holds the row until they are done (`hold_still`).
create table business (id text primary key, name text not null, rights int not null default 0);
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
-- A connection: a person's own, or the one their AI uses for them (`via` names it), and when it ends. Only the key's hash is kept.
create table access (
  token_sha256 text primary key, business text not null references business, person text not null references person, via text check (via <> ''),
  until timestamptz not null default now() + interval '90 days'
);
-- What `sign_in` seals its answer with, so nobody can write that answer themselves. Made here, and read by nobody.
create table seal (k bytea not null default sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')));
insert into seal default values;

-- Every version of every record, never changed. The newest one is the record. A value is kept as `json`, letter for letter:
-- `jsonb` would put its fields in another order, and what a run wrote would no longer read back as what it wrote.
create table version (
  business text not null references business, type text not null, id text not null, n int not null check (n > 0),
  value json not null, person text not null references person, via text, approved boolean not null, alone boolean not null default false,
  -- Why a person made it live before what it waits for was there, and what was missing then (./live-after.sql).
  draft uuid, task text, despite jsonb, at timestamptz not null default clock_timestamp(),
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
  base int not null, value json not null, reads jsonb, -- null: whatever the version before it rested on
  person text not null references person, via text,
  at timestamptz not null default clock_timestamp(),
  built_on jsonb, -- the drafts it was written from, which must be live before it can be
  asks boolean not null default true, -- false: nobody has to approve it, it only waits for those
  rev int not null default 1, -- goes up when a later run writes in it while it waits, so whoever decides can say which one they saw
  paths text[], -- the paths that runs filled in; null: it was written whole
  verdict text check (verdict in ('yes', 'no', 'withdrawn')), decided_by text references person, decided_at timestamptz, why text
);
create unique index one_open_draft on draft (business, type, id) where verdict is null;
-- An open run of a process: what it waits on, and the last answer it was given. Its lines quote records, so `reads` names
-- every record type in them, and only somebody who may read all of those sees the run.
create table run (
  run uuid primary key default gen_random_uuid(), business text not null references business, name text not null, version text not null, reads text[] not null,
  person text not null references person, opened timestamptz not null default clock_timestamp(), closed timestamptz,
  waits json, answer json, again json,
  rerun json, -- on a run started again from a step of a finished one: that run, the step, who asked, and the steps it had met
  ended json -- the line a finished run leaves, as the run log shows it
);
create unique index one_open_run on run (business, name) where closed is null;
-- What one answer of a model used, once for each answer of a step in a run, written before the answer is used and never changed.
create table cost_entry (
  business text not null references business, run uuid not null references run, step text not null, attempt int not null check (attempt > 0),
  process text not null, engine text not null check (engine = 'model'), model text not null,
  tokens_in bigint check (tokens_in >= 0), tokens_out bigint check (tokens_out >= 0), -- both null when no answer came back, so what it used is unknown
  estimate boolean not null default false, -- the provider counted no tokens, so Naive did
  request text, -- the provider's own name for the answer
  check (num_nulls(tokens_in, tokens_out) = 0 or num_nulls(tokens_in, tokens_out) = 2 and not estimate and request is null),
  at timestamptz not null default clock_timestamp(), primary key (run, step, attempt)
);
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
  body text not null, sha256 text not null check (sha256 = encode(sha256(convert_to(body, 'UTF8')), 'hex')), reads jsonb not null, person text not null references person, via text, at timestamptz not null default clock_timestamp()
);

-- Who is asking. `sign_in` writes it for this transaction and seals it; a sealed word copied to another transaction is worth nothing.
create function sealed(words text) returns text language sql stable security definer set search_path = public, pg_temp as $$
  select encode(sha256(k || sha256(k || convert_to(concat_ws('|', pg_backend_pid(), extract(epoch from transaction_timestamp()), words), 'UTF8'))), 'hex') from seal
$$;
create function who() returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select case when current_setting('naive.seal', true) = sealed(w) then w::jsonb end from (select current_setting('naive.who', true)) x(w)
$$;
create function me() returns text language sql stable set search_path = public, pg_temp as $$ select who() ->> 'person' $$;
create function here() returns text language sql stable set search_path = public, pg_temp as $$ select who() ->> 'business' $$;
create function through() returns text language sql stable set search_path = public, pg_temp as $$ select who() ->> 'via' $$;
-- Whether the key still works and its person is still in the business.
create function present() returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from access a join member m on m.business = a.business and m.person = a.person
    where a.token_sha256 = who() ->> 'key' and a.until > clock_timestamp() and (m.until is null or m.until > clock_timestamp()))
$$;
-- `speaks_for_me` names an assistant that acts on a person's own key, such as a run of a process. It can only take rights
-- away: what it writes waits for a person like any AI's, and a key that is an AI's already stays that AI's.
create function sign_in(token text, speaks_for_me text default null) returns table (business text, person text, via text) language plpgsql security definer set search_path = public, pg_temp as $$
  declare words text;
  begin
    select jsonb_build_object('business', a.business, 'person', a.person, 'via', coalesce(a.via, nullif(speaks_for_me, '')), 'key', a.token_sha256)::text into words from access a where a.token_sha256 = encode(sha256(convert_to(token, 'UTF8')), 'hex');
    perform set_config('naive.who', coalesce(words, ''), true), set_config('naive.seal', case when words is null then '' else sealed(words) end, true);
    if words is not null and present() then return query select here(), me(), through(); end if;
  end
$$;

-- What this person may do, as the record types they may do it to.
create function types(verb text) returns text[] language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(array_agg(distinct r.type), '{}') from member m join role_right r on r.business = m.business and r.role = m.role
  where m.business = here() and m.person = me() and (m.until is null or m.until > clock_timestamp()) and r.can = verb
$$;
create function i_can(verb text, kind text) returns boolean language sql stable set search_path = public, pg_temp as $$ select types(verb) && array[kind, '*'] $$;
create function others_approve(kind text) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from member m join role_right r on r.business = m.business and r.role = m.role
    where m.business = here() and m.person <> me() and (m.until is null or m.until > clock_timestamp()) and r.can = 'approve' and r.type in (kind, '*'))
$$;
-- Only a person approves, and not their own work while somebody else may.
create function mine_to_decide(kind text, author text, author_via text) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select through() is null and i_can('approve', kind) and (author_via is not null or author <> me() or not others_approve(kind))
$$;

create function refuse(rule text, words text) returns void language plpgsql as $$ begin raise exception using errcode = 'NAIVE', message = words, detail = rule; end $$;
-- Everyone who acts holds the business's row until they are done, and every change of rights has to take it. So a right
-- taken in the same moment is gone before the act looks, or is taken after the act is finished.
create function hold_still() returns void language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    perform 1 from business where id = here() for share;
    if not present() then perform refuse('no-access', 'this connection''s key is not known'); end if;
  end
$$;
create function rights_changed() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin update business set rights = rights + 1 where id in (old.business, new.business); return null; end
$$;
create trigger changed after insert or update or delete on member for each row execute function rights_changed();
create trigger changed after insert or update or delete on role_right for each row execute function rights_changed();
create trigger changed after insert or update or delete on gated for each row execute function rights_changed();
create trigger changed after update or delete on access for each row execute function rights_changed();
-- Whatever somebody may approve, somebody who is staying may always approve. Looked at when the change is complete, so a
-- business can change hands in one step.
create function still_approved() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  declare lost text;
  begin
    select r.type into lost from role_right r where tg_table_name = 'member' and r.business = old.business and r.role = to_jsonb(old) ->> 'role' and r.can = 'approve'
      and not exists (select 1 from member m join role_right o on o.business = m.business and o.role = m.role where m.business = old.business and m.until is null and o.can = 'approve' and o.type in (r.type, '*')) limit 1;
    if tg_table_name = 'role_right' and to_jsonb(old) ->> 'can' = 'approve'
      and not exists (select 1 from member m join role_right o on o.business = m.business and o.role = m.role where m.business = old.business and m.until is null and o.can = 'approve' and o.type in (to_jsonb(old) ->> 'type', '*')) then lost := to_jsonb(old) ->> 'type'; end if;
    if lost is not null and exists (select 1 from business where id = old.business) then
      perform refuse('last-approver', format('nobody who is staying could approve %s records; name somebody first', case lost when '*' then 'all' else lost end));
    end if;
    return null;
  end
$$;
create constraint trigger stays after update or delete on member deferrable initially deferred for each row execute function still_approved();
create constraint trigger stays after update or delete on role_right deferrable initially deferred for each row execute function still_approved();
-- A business that has a founder keeps one on its list of people (a `people` record), a draft's too. The roles are the founding
-- ones of the role library, and people-founder-rows-test.ts holds the two together.
create function founding(role text) returns boolean language sql immutable as $$ select role in ('founder', 'co-founder', 'general-partner') $$;
create function names_a_founder() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if exists (select 1 from member m where m.business = new.business and m.until is null and founding(m.role))
      and not exists (select 1 from jsonb_path_query(new.value::jsonb, '$.people[*].role') r where founding(r #>> '{}')) then
      perform refuse('last-approver', 'nobody on this list could approve everything, because it names no founder, so nothing was written: name at least one founder on it, with the role founder');
    end if;
    return new;
  end
$$;
create trigger keeps_a_founder before insert on version for each row when (new.type = 'people') execute function names_a_founder();
create trigger keeps_a_founder before insert on draft for each row when (new.type = 'people') execute function names_a_founder();

-- Refuses a claim to have read a version this person may not see, in the same words whether or not it exists.
create function must_have_read(reads jsonb) returns void language plpgsql stable security definer set search_path = public, pg_temp as $$
  declare x record;
  begin
    for x in select r.type, r.id, r.n from jsonb_to_recordset(reads) r(type text, id text, n int) loop
      if not i_can('read', x.type) or not exists (select 1 from version v where v.business = here() and v.type = x.type and v.id = x.id and v.n = x.n) then
        perform refuse('not-read', format('no version %s of %s %s that %s may see', x.n, x.type, x.id, me()));
      end if;
    end loop;
  end
$$;
-- Writes a version and what it rests on. Called by `change`, `decide` and `save_shown` only. `agreed_by` is the person whose yes
-- to a run's question it is saved on: it is theirs, as if they had said yes to the draft.
create function keep(kind text, rid text, at_n int, v json, reads jsonb, yes boolean, lone boolean, from_draft uuid, for_task text, agreed_by text default null, over jsonb default null) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
  begin
  perform set_config('naive.engine', 'yes', true);
    insert into version (business, type, id, n, value, person, via, approved, alone, draft, task, despite) values (here(), kind, rid, at_n, v, coalesce(agreed_by, me()), case when agreed_by is null then through() end, yes, lone, from_draft, for_task, over);
    if reads is null then
      insert into rests_on select o.business, o.type, o.id, at_n, o.on_type, o.on_id, o.on_n from rests_on o where o.business = here() and o.type = kind and o.id = rid and o.n = at_n - 1;
    else
      insert into rests_on select distinct on (r.type, r.id) here(), kind, rid, at_n, r.type, r.id, r.n from jsonb_to_recordset(reads) r(type text, id text, n int)
        where (r.type, r.id) <> (kind, rid) order by r.type, r.id, r.n desc;
    end if;
    return jsonb_build_object('saved', jsonb_build_object('type', kind, 'id', rid, 'n', at_n));
  end
$$;
-- Saves a change, or keeps it as a draft when a person has to approve it. `reads` is null when nothing new was read: the
-- links stay as they were, also the ones this person may not see.
-- `built_on` names drafts it was written from, so it waits for them even when nobody has to approve it. A run that writes a
-- record again before a person answered takes its own earlier draft back. `beside` is a rerun's: a record any version of
-- which came from anybody but a run, or got a person's yes, then stays in force, and the change waits (EE-597).
-- `despite` is why a person makes it live before what it waits for is there (./live-after.sql).
create function change(kind text, rid text, from_n int, v json, reads jsonb, for_task text, built_on jsonb default null, despite text default null, beside boolean default false) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
  declare kept version; waiting draft; made uuid; broke text; asks boolean; still jsonb;
  begin
  perform set_config('naive.engine', 'yes', true);
    perform hold_still();
    if not i_can('write', kind) then perform refuse('no-right', format('%s may not write %s records', me(), kind)); end if;
    select * into kept from version x where x.business = here() and x.type = kind and x.id = rid order by x.n desc limit 1;
    -- A task of a run that did not hear its write was saved writes it again. It is the same write, so it is saved once.
    if for_task like 'run:%/%' and kept.task = for_task and kept.person = me() and kept.via is not distinct from through() and kept.value::jsonb = v::jsonb and not is_back(kept) then
      return jsonb_build_object('unchanged', jsonb_build_object('type', kind, 'id', rid, 'n', kept.n)); end if;
    if coalesce(kept.n, 0) <> from_n then perform refuse('moved', format('%s %s is at version %s, and this change was written from version %s. Read it again.', kind, rid, coalesce(kept.n, 0), from_n)); end if;
    perform must_have_read(reads);
    if through() is not null and not exists (select 1 from record_type r where r.type = kind) then
      perform refuse('no-type', format('these tables know no record type %s, so nothing says which of its moves are a person''s', kind)); end if;
    broke := coalesce(no_step(kind, case when not is_back(kept) then kept.value::jsonb end, v::jsonb), not_as_registered(kind, rid, kept.value::jsonb, v::jsonb, through() is null), not_as_given(kind, rid, kept.value::jsonb, v::jsonb), held_already(kind, rid, v::jsonb),
      not_theirs(kind, rid, case when not is_back(kept) then kept.value::jsonb end, v::jsonb, through(), for_task));
    if broke is not null then perform refuse('no-step', broke); end if;
    asks := must_ask(kind, kept) or yes_first(kind, rid, kept, v::jsonb) or through() is not null and (persons_own(kind, kept.value::jsonb, v::jsonb, assistant()) or claims_act(kind, case when not is_back(kept) then kept.value::jsonb end, v::jsonb) or live_wait(kind, v::jsonb) is not null)
      or beside and through() is not null and exists (select 1 from version x where x.business = here() and x.type = kind and x.id = rid and (x.via is null or coalesce(x.task, '') not like 'run:%/%'));
    select jsonb_agg(b) into still from jsonb_to_recordset(built_on) b(type text, id text)
      where exists (select 1 from draft d where d.business = here() and d.type = b.type and d.id = b.id and d.verdict is null and i_can('read', d.type)) and (b.type, b.id) <> (kind, rid);
    if not asks and still is null then return keep(kind, rid, from_n + 1, v, reads, false, false, null, for_task, null, live_despite(kind, v::jsonb, despite)); end if;
    if still is null and mine_to_decide(kind, me(), through()) then return keep(kind, rid, from_n + 1, v, reads, true, true, null, for_task, null, live_despite(kind, v::jsonb, despite)); end if;
    -- Nobody is asked to approve again what they already approved, word for word. It stays marked if what it rests on moved.
    if through() is not null and kept.approved and not is_back(kept) and kept.value::jsonb = v::jsonb and i_can('read', kind) then return jsonb_build_object('unchanged', jsonb_build_object('type', kind, 'id', rid, 'n', kept.n)); end if;
    select * into waiting from draft d where d.business = here() and d.type = kind and d.id = rid and d.verdict is null;
    if waiting.draft is not null and through() is not null and waiting.via is not null and for_task like 'run:%/%' and split_part(for_task, '/', 1) = split_part(waiting.task, '/', 1) and waiting.value::jsonb <> v::jsonb then
      update draft x set verdict = 'withdrawn', decided_at = clock_timestamp(), why = 'written again by the same run' where x.draft = waiting.draft;
      waiting := null;
    end if;
    if waiting.value::jsonb = v::jsonb and i_can('read', kind) then made := waiting.draft;
    elsif waiting.draft is not null then perform refuse('draft-open', format('a draft of %s %s already waits for a person: %s', kind, rid, waiting.draft));
    else insert into draft (business, type, id, task, base, value, reads, person, via, built_on, asks) values (here(), kind, rid, for_task, from_n, v, reads, me(), through(), still, asks) returning draft.draft into made;
    end if;
    return jsonb_build_object('waits', made, 'type', kind, 'id', rid, 'asks', asks);
  exception when unique_violation then
    get stacked diagnostics broke = constraint_name;
    if broke = 'one_open_draft' then perform refuse('draft-open', format('a draft of %s %s was handed in a moment ago and waits for a person', kind, rid)); end if;
    perform refuse('moved', format('%s %s was changed a moment ago. Read it again.', kind, rid));
  end
$$;
-- A person's yes or no. A yes and its version are one act. `words` is the record as they approve it, when they filled
-- something in: the draft keeps what was asked, so what they changed stays plain to see. `saw` is the draft's `rev` they
-- looked at: an answer to a draft that somebody wrote in since is refused.
create function decide(which uuid, yes boolean, reason text, words json default null, saw int default null, for_task text default null, despite text default null, shown jsonb default null) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
  declare d draft; now_n int; b record; read_too jsonb := '[]'; own jsonb; kept version; broke text;
  begin
  perform set_config('naive.engine', 'yes', true);
    if through() is not null then perform refuse('person-only', format('only a person decides, and this connection is %s''s', through())); end if;
    perform hold_still();
    select * into d from draft x where x.draft = which and x.business = here() and i_can('read', x.type) for update;
    if d.draft is null then perform refuse('no-draft', format('no draft %s that %s may see', which, me())); end if;
    if d.verdict is not null then perform refuse('decided', format('draft %s was already answered %s', which, d.verdict)); end if;
    if not i_can('approve', d.type) then perform refuse('no-right', format('%s may not approve %s records', me(), d.type)); end if;
    if not mine_to_decide(d.type, d.person, d.via) then perform refuse('own-work', format('%s wrote this, and somebody else may approve it, so they must', me())); end if;
    if saw is distinct from d.rev and (saw is not null or d.rev > 1) then perform refuse('moved', format('this draft of %s %s was written in since: it is at version %s, and the answer was to %s. Look at it again.', d.type, d.id, d.rev, coalesce('version ' || saw, 'none that it names'))); end if;
    select coalesce(max(n), 0) into now_n from version x where x.business = here() and x.type = d.type and x.id = d.id;
    if yes and now_n <> d.base then perform refuse('moved', format('%s %s changed after this draft was written', d.type, d.id)); end if;
    if yes then
      select * into kept from version x where x.business = here() and x.type = d.type and x.id = d.id and x.n = now_n;
      broke := coalesce(no_step(d.type, case when not is_back(kept) then kept.value::jsonb end, coalesce(words, d.value)::jsonb), not_as_registered(d.type, d.id, kept.value::jsonb, coalesce(words, d.value)::jsonb, true),
        not_as_given(d.type, d.id, kept.value::jsonb, coalesce(words, d.value)::jsonb), held_already(d.type, d.id, coalesce(words, d.value)::jsonb));
      if broke is not null then perform refuse('no-step', broke); end if;
      for b in select r.type, r.id from jsonb_to_recordset(d.built_on) r(type text, id text) loop
        if exists (select 1 from draft x where x.business = here() and x.type = b.type and x.id = b.id and x.verdict is null) or not exists (select 1 from version x where x.business = here() and x.type = b.type and x.id = b.id) then
          perform refuse('built-on-draft', format('%s %s was written from a draft that is not live yet', d.type, d.id));
        end if;
        read_too := read_too || (select jsonb_agg(jsonb_build_object('type', x.type, 'id', x.id, 'n', x.n)) from (select v.type, v.id, max(v.n) as n from version v where v.business = here() and v.type = b.type and v.id = b.id group by 1, 2) x);
      end loop;
      -- What the person was shown counts too. Where the draft names a version of the same record itself, that one stays, because the words that are approved were worked out from it.
      perform must_have_read(shown);
      own := coalesce(d.reads, (select jsonb_agg(jsonb_build_object('type', o.on_type, 'id', o.on_id, 'n', o.on_n)) from rests_on o where o.business = d.business and o.type = d.type and o.id = d.id and o.n = d.base), '[]') || read_too;
      read_too := read_too || coalesce((select jsonb_agg(s) from jsonb_to_recordset(shown) s(type text, id text, n int)
        where (s.type, s.id) <> (d.type, d.id) and not exists (select 1 from jsonb_to_recordset(own) x(type text, id text) where (x.type, x.id) = (s.type, s.id))), '[]');
    end if;
    update draft x set verdict = case when yes then 'yes' else 'no' end, decided_by = me(), decided_at = clock_timestamp(), why = reason where x.draft = which;
    if not yes then return null; end if;
    return keep(d.type, d.id, d.base + 1, coalesce(words, d.value), case when read_too = '[]' then d.reads else own || read_too end, true, d.via is null and d.person = me(), which, coalesce(for_task, d.task), null, live_despite(d.type, coalesce(words, d.value)::jsonb, despite));
  exception when unique_violation then perform refuse('moved', format('%s %s changed after this draft was written', d.type, d.id));
  end
$$;
-- Takes back a draft an AI wrote. It becomes no record, and the row says who took it back.
create function withdraw(which uuid, reason text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare d draft;
  begin
  perform set_config('naive.engine', 'yes', true);
    perform hold_still();
    select * into d from draft x where x.draft = which and x.business = here() and i_can('read', x.type) and x.verdict is null for update;
    if d.draft is null then return; end if;
    if not i_can('write', d.type) or d.via is null and d.person <> me() then perform refuse('no-right', format('%s may not take back this draft of %s', me(), d.type)); end if;
    update draft x set verdict = 'withdrawn', decided_by = me(), decided_at = clock_timestamp(), why = reason where x.draft = which;
  end
$$;
-- What a draft was written from, as far as this person may see it.
create function draft_reads(which uuid) returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('type', r.type, 'id', r.id, 'n', r.n)), '[]') from draft d cross join lateral (
      select x.type, x.id, x.n from jsonb_to_recordset(d.reads) x(type text, id text, n int)
      union all select o.on_type, o.on_id, o.on_n from rests_on o where d.reads is null and o.business = d.business and o.type = d.type and o.id = d.id and o.n = d.base) r
  where d.draft = which and d.business = here() and i_can('read', d.type) and (i_can('write', d.type) or i_can('approve', d.type)) and i_can('read', r.type)
$$;
-- The records a draft was written from, with those of the drafts it was built on. What only the person who said yes to it was shown is not among them.
create function drafted_from(which uuid) returns table (type text, id text) language sql stable security definer set search_path = public, pg_temp as $$
  select r.type, r.id from jsonb_to_recordset(draft_reads(which)) r(type text, id text)
  union select b.type, b.id from draft d cross join lateral jsonb_to_recordset(d.built_on) b(type text, id text)
    where d.draft = which and d.business = here() and i_can('read', d.type) and (i_can('write', d.type) or i_can('approve', d.type)) and i_can('read', b.type)
$$;
-- An answer, a finished task and a document are added as rows. Rights are looked at again here, once nobody can change them.
create function may_add() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    perform hold_still();
    if tg_table_name = 'answer' then
      if not i_can('write', to_jsonb(new) ->> 'type') then perform refuse('no-right', format('%s may not write %s records', me(), to_jsonb(new) ->> 'type')); end if;
    elsif tg_table_name = 'task_done' then
      if types('write') = '{}' then perform refuse('no-right', format('%s may not write any record', me())); end if;
    else perform must_have_read(to_jsonb(new) -> 'reads');
    end if;
    return new;
  end
$$;
create trigger may before insert on answer for each row execute function may_add();
create trigger may before insert on task_done for each row execute function may_add();
create trigger may before insert on document for each row execute function may_add();

-- Why a record may no longer hold: every record beneath it that this person may see, however far down, that has changed
-- since it was read. It runs as the person, so a record they may not see is not hinted at.
create function newest(kind text, rid text) returns int language sql stable set search_path = public, pg_temp as $$
  select coalesce(max(n), 0) from version where business = here() and type = kind and id = rid
$$;
-- Records can rest on each other in a circle. So each record is asked only once, at the fewest steps that lead to it.
create function shaken(kind text, rid text) returns table (type text, id text, was int, is_now int, steps int) language plpgsql stable set search_path = public, pg_temp as $$
  #variable_conflict use_column
  declare
    types text[] := array[kind]; ids text[] := array[rid]; -- every record met so far, the ones not asked yet at the end
    asked int := 0; met int; found_at jsonb := '[]'; read jsonb;
  begin
    for step in 1..50 loop
      met := cardinality(types);
      select jsonb_agg(distinct jsonb_build_object('type', r.on_type, 'id', r.on_id, 'n', r.on_n, 'steps', step)) into read
        from unnest(types[asked + 1:met], ids[asked + 1:met]) w(type, id)
        join rests_on r on r.business = (select here()) and r.type = w.type and r.id = w.id and r.n = newest(w.type, w.id);
      exit when read is null;
      found_at := found_at || read;
      asked := met;
      select types || coalesce(array_agg(x.type), '{}'), ids || coalesce(array_agg(x.id), '{}') into types, ids
        from (select distinct r.type, r.id from jsonb_to_recordset(read) r(type text, id text)
              except select * from unnest(types, ids)) x;
      exit when cardinality(types) = met;
    end loop;
    return query select r.type, r.id, r.n, newest(r.type, r.id), min(r.steps) from jsonb_to_recordset(found_at) r(type text, id text, n int, steps int)
      where newest(r.type, r.id) > r.n group by 1, 2, 3 order by 5, 1, 2, 3;
  end
$$;

-- Who sees which rows. `(select ...)` is worked out once for a statement, not once for a row.
alter table business enable row level security;   create policy see on business for select using (id = (select here()) and (select present()));
alter table member enable row level security;     create policy see on member for select using (business = (select here()) and (person = (select me()) or (select i_can('read', '*'))));
alter table person enable row level security;     create policy see on person for select using (id in (select m.person from member m));
alter table role_right enable row level security; create policy see on role_right for select using (business = (select here()) and ((select i_can('read', '*')) or role in (select m.role from member m where m.person = (select me()) and (m.until is null or m.until > clock_timestamp()))));
alter table gated enable row level security;      create policy see on gated for select using (business = (select here()) and (select types('read') || types('write')) && array[type, '*']);
alter table access enable row level security;
alter table seal enable row level security;
alter table version enable row level security;    create policy see on version for select using (business = (select here()) and (select types('read')) && array[type, '*']);
alter table rests_on enable row level security;   create policy see on rests_on for select using (business = (select here()) and (select types('read')) && array[type, '*'] and (select types('read')) && array[on_type, '*']);
-- A draft is not the record yet, so only those who write or approve that type see it.
alter table draft enable row level security;      create policy see on draft for select using (business = (select here()) and (select types('read')) && array[type, '*'] and (select types('write') || types('approve')) && array[type, '*']);
alter table answer enable row level security;     create policy see on answer for select using (business = (select here()) and (select types('read')) && array[type, '*']);
create policy save on answer for insert with check (business = here() and person = me() and via is not distinct from through());
-- A run is seen and carried on by those who may read everything it reads and may write.
alter table run enable row level security;
create policy see on run for select using (business = (select here()) and ((select i_can('read', '*')) or reads <@ (select types('read'))) and (select types('write')) <> '{}');
create policy open on run for insert with check (business = here() and person = me() and closed is null and (i_can('read', '*') or reads <@ types('read')) and types('write') <> '{}');
create policy go_on on run for update using (closed is null and business = (select here()) and ((select i_can('read', '*')) or reads <@ (select types('read'))) and (select types('write')) <> '{}')
  with check (business = here());
alter table task_done enable row level security;  create policy see on task_done for select using (business = (select here()) and (select types('write')) <> '{}');
create policy save on task_done for insert with check (business = here() and person = me() and via is not distinct from through());
-- The line a finished run leaves, once, for a run its caller may carry on.
create function run_ended(which uuid, line json) returns void language sql security definer set search_path = public, pg_temp as $$
  update run set ended = line where run = which and business = here() and closed is not null and ended is null and types('write') <> '{}' and (i_can('read', '*') or reads <@ types('read'))
$$;
-- What a run spent is seen by those who see the run, and added while it is open by those who may carry it on.
alter table cost_entry enable row level security; create policy see on cost_entry for select using (business = (select here()) and run in (select r.run from run r));
create policy add on cost_entry for insert with check (business = here() and exists (select 1 from run r where r.run = cost_entry.run and r.business = cost_entry.business and r.closed is null));
-- A document is seen by those who may see everything it was written from. One that names nothing is seen by its writer and by those who may see everything.
alter table document enable row level security;   create policy see on document for select using (business = (select here()) and (select present()) and case
  when reads = '[]' then person = (select me()) or (select i_can('read', '*'))
  else not exists (select 1 from jsonb_array_elements(reads) x where not (select types('read')) && array[x ->> 'type', '*']) end);
create policy save on document for insert with check (business = here() and person = me() and via is not distinct from through());

-- A version that was taken back. The record is there again when a newer version of it is written.
create table taken_back (
  business text not null, type text not null, id text not null, n int not null, why text not null,
  person text not null references person, via text, at timestamptz not null default clock_timestamp(),
  by_person boolean not null generated always as (via is null) stored, -- a person may take back what an AI took back before, and then theirs stands
  primary key (business, type, id, n, by_person), foreign key (business, type, id, n) references version
);

-- The record types these tables know, and which moves of a record, or of a part of a list inside it, are a person's:
-- `person-moves.json`, which packages/naive/importers/person-moves.ts writes from the same tables the door of a business's
-- files reads, and which says what each column means. No policy and no grant, as with taken_back.
create table record_type (type text primary key, class text, level text, proposed jsonb not null, live_after jsonb, acts jsonb);
alter table record_type enable row level security;
create table lifecycle (
  type text not null references record_type, list text not null, part text not null, at text not null, first text not null,
  signs jsonb not null, kept boolean not null, rows jsonb, program jsonb not null, assistant jsonb not null, primary key (type, list, at)
);
alter table lifecycle enable row level security;
-- Whether an assistant holds this key, as against a program that speaks for the person whose key it is.
create function assistant() returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from access a where a.token_sha256 = who() ->> 'key' and a.via is not null)
$$;
-- What a lifecycle is about in a record: the record itself, or each part of its list by its id. A field that holds one part is a list of one.
create function parts_of(l lifecycle, r jsonb) returns table (id text, v jsonb, nth bigint) language sql immutable set search_path = public, pg_temp as $$
  select '', r, 1::bigint where l.list = '' and r is not null
  union all select case jsonb_typeof(r -> l.list) when 'object' then coalesce(x ->> l.part, l.list) else x ->> l.part end, x, n
    from jsonb_array_elements(case jsonb_typeof(r -> l.list) when 'array' then r -> l.list when 'object' then jsonb_build_array(r -> l.list) else '[]' end) with ordinality p(x, n) where l.list <> ''
$$;
create function has_yes(l lifecycle, v jsonb) returns boolean language sql immutable set search_path = public, pg_temp as $$
  select exists (select 1 from jsonb_array_elements(l.signs) s where nullif(v #> array(select jsonb_array_elements_text(s)), 'null') is not null)
$$;
-- Whether one step is a person's: it moves the record where only a person moves it, it rewords what a person approved, or it
-- says who said yes. An empty field may be filled while a program moves the record on.
create function persons_step(l lifecycle, rules jsonb, was jsonb, now jsonb) returns boolean language sql immutable set search_path = public, pg_temp as $$
  select coalesce(stood <> stands and not rules -> 'free' ? (stood || '>' || stands), true)
    or rules -> 'held' ? stood and exists (select 1 from jsonb_object_keys(was || now) k where k not in ('updated', l.at) and not coalesce(rules -> 'open' -> stood, '[]') ? k
      and nullif(was -> k, 'null') is distinct from nullif(now -> k, 'null') and (stood = stands or nullif(was -> k, 'null') is not null))
    or exists (select 1 from jsonb_array_elements(l.signs) s, lateral (select array(select jsonb_array_elements_text(s)) as at) f where nullif(now #> f.at, 'null') is distinct from nullif(was #> f.at, 'null'))
    or l.kept and has_yes(l, was) and was is distinct from now
  from (select case when was is null then 'absent' else coalesce(was ->> l.at, l.first) end as stood, coalesce(now ->> l.at, l.first) as stands) x where l.at <> ''
  union all select exists (select 1 from jsonb_array_elements(l.signs) s, lateral (select array(select jsonb_array_elements_text(s)) as at) f where nullif(now #> f.at, 'null') is distinct from nullif(was #> f.at, 'null'))
    or l.kept and has_yes(l, was) and was is distinct from now where l.at = ''
$$;
-- Whether a change to a record is only a person's to make. `direct` is an assistant's own write, which may do less than a program's.
create function persons_own(kind text, was jsonb, now jsonb, direct boolean) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from lifecycle l where l.type = kind and (
    exists (select 1 from parts_of(l, now) p left join lateral (select w.v from parts_of(l, was) w where w.id = p.id order by w.nth desc limit 1) b on true
      where p.id is null or persons_step(l, case when direct then l.assistant else l.program end, b.v, p.v))
    or l.kept and exists (select 1 from parts_of(l, was) w where has_yes(l, w.v) and not exists (select 1 from parts_of(l, now) p where p.id = w.id))))
$$;
-- What a record says a person did: each marked field of its type that says something, with the outermost list entry it sits in.
create function acts_in(marks jsonb, r jsonb) returns table (at jsonb, entry jsonb, says jsonb) language sql immutable set search_path = public, pg_temp as $$
  with recursive step(at, unless, way, entry, says) as (
    select m -> 'at', coalesce(m -> 'unless', '[]'), m -> 'at', null::jsonb, r from jsonb_array_elements(marks) m
    union all select s.at, s.unless, s.way - 0, case when s.way ->> 0 = '[]' then coalesce(s.entry, x.v) else s.entry end, x.v from step s, lateral (
      select e as v from jsonb_array_elements(case when s.way ->> 0 = '[]' and jsonb_typeof(s.says) = 'array' then s.says else '[]' end) e
      union all select s.says -> (s.way ->> 0) where jsonb_typeof(s.says) = 'object' and s.says ? (s.way ->> 0)) x
  )
  select s.at, s.entry, s.says from step s where s.way = '[]' and s.says not in ('null', '""', '[]') and not s.unless @> s.says
$$;
-- Whether a change says a person did something that the record does not say already, as `claimsPersonAct` asks for a folder
-- (packages/naive/src/records/person-acts.ts, EE-683). Taking such a word away is no claim.
create function claims_act(kind text, was jsonb, now jsonb) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from record_type t, acts_in(t.acts, now) n where t.type = kind
    and not exists (select 1 from acts_in(t.acts, was) w where w.at = n.at and w.entry is not distinct from n.entry and w.says = n.says))
$$;
-- Why no lifecycle has the move a change makes, whoever makes it, or null when one has.
create function no_step(kind text, was jsonb, now jsonb) returns text language sql stable security definer set search_path = public, pg_temp as $$
  select case when p.id is null then format('a part of %s names no %s, so its %s cannot be judged', l.list, l.part, l.at)
      else format('%s%s does not go from %s to %s', kind, case when l.list <> '' then format(' %s %s', l.list, p.id) end, x.stood, coalesce(nullif(x.stands, ''), 'nothing')) end
    from lifecycle l, parts_of(l, now) p
      left join lateral (select w.v from parts_of(l, was) w where w.id = p.id order by w.nth desc limit 1) b on true,
      lateral (select case when b.v is null then 'absent' else coalesce(b.v ->> l.at, l.first) end as stood, coalesce(p.v ->> l.at, l.first) as stands) x
    where l.type = kind and l.rows <> 'null' and (p.id is null or x.stood <> x.stands and not l.rows ? (x.stood || '>' || x.stands)) limit 1
$$;
-- Whether a record stands where only a person puts it, or holds a part they said yes to. An assistant does not take that back.
create function settled(kind text, v jsonb, direct boolean) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from lifecycle l, lateral parts_of(l, v) p where l.type = kind
    and (case when direct then l.assistant else l.program end -> 'held' ? coalesce(p.v ->> l.at, l.first) or has_yes(l, p.v)))
$$;
-- Whether a change to a record waits for a person: they approved it, or this kind of record always waits, or they took it
-- back. What a person took back, an AI brings back only as a draft, whatever limits the business set.
create function must_ask(kind text, v version) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(v.approved, false) or exists (select 1 from gated g where g.business = here() and g.type = kind)
    or through() is not null and exists (select 1 from taken_back t where t.business = v.business and t.type = v.type and t.id = v.id and t.n = v.n and t.via is null)
$$;
create function is_back(v version) returns boolean language sql stable security definer set search_path = public, pg_temp as $$ select exists (select 1 from taken_back t where t.business = v.business and t.type = v.type and t.id = v.id and t.n = v.n) $$;
-- Whether a record of this type stands where a program may still work on it.
create function stands(t record_type, v jsonb) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from lifecycle l where l.type = t.type and l.list = '' and t.proposed ? coalesce(v ->> l.at, l.first))
$$;
-- Whether a change to a record of this type waits for a yes because of what the type is, such as a contract or a payment,
-- also in a business that listed nothing in `gated`: an AI's, and that of a person who may write the type and not approve
-- it. The business's own decision rights may move a type's kind of decision, but never what the founder alone decides. A
-- type the tables do not know is refused before this is asked.
-- A program that speaks for a person keeps working on a record that is only proposed, while nobody but a program has
-- written it and no draft of it was ever put to a person (EE-531). An assistant with its own key does not.
create function yes_first(kind text, rid text, kept version, v jsonb) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select (through() is not null or not i_can('approve', kind))
    and coalesce(case when t.level = 'escalate' then t.level else coalesce(own.level, t.level) end in ('escalate', 'recommend-approve'), false)
    and not (coalesce(through() like 'program:%', false) and not assistant() and stands(t, v) and (kept.n is null or stands(t, kept.value::jsonb))
      and not exists (select 1 from version x where x.business = here() and x.type = kind and x.id = rid and (x.via is null or x.via not like 'program:%' or x.approved))
      and not exists (select 1 from taken_back b where b.business = here() and b.type = kind and b.id = rid)
      and not exists (select 1 from draft d where d.business = here() and d.type = kind and d.id = rid))
  from (select kind) k left join record_type t on t.type = k.kind
    left join lateral (select c ->> 'level' as level from (select r.value::jsonb as value from version r where r.business = here() and r.type = 'decision-rights' and not is_back(r) order by r.at desc, r.n desc limit 1) r,
      jsonb_array_elements(r.value -> 'classes') c where c ->> 'id' = t.class limit 1) own on true
$$;
-- Whether this version was taken back, for somebody who may read it. To anybody else the answer is always no.
create function gone(kind text, rid text, at_n int) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select i_can('read', kind) and exists (select 1 from taken_back t where t.business = here() and t.type = kind and t.id = rid and t.n = at_n)
$$;
-- Takes back the newest version of a record. What a person approved, or has to, only a person who may approve it takes back.
-- An AI takes back only a record no person ever wrote in.
create function take_back(kind text, rid text, at_n int, reason text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare kept version;
  begin
  perform set_config('naive.engine', 'yes', true);
    perform hold_still();
    if not i_can('write', kind) then perform refuse('no-right', format('%s may not write %s records', me(), kind)); end if;
    perform must_have_read(jsonb_build_array(jsonb_build_object('type', kind, 'id', rid, 'n', at_n)));
    select * into kept from version v where v.business = here() and v.type = kind and v.id = rid order by v.n desc limit 1;
    if kept.n <> at_n then perform refuse('moved', format('%s %s is at version %s. Read it again.', kind, rid, kept.n)); end if;
    if (kept.approved or exists (select 1 from gated g where g.business = here() and g.type = kind)) and (through() is not null or not i_can('approve', kind)) or yes_first(kind, rid, kept, kept.value::jsonb)
      or through() is not null and (settled(kind, kept.value::jsonb, assistant()) or exists (select 1 from version x where x.business = here() and x.type = kind and x.id = rid and x.via is null)) then
      perform refuse('person-only', format('only a person who may approve %s records takes this one back', kind));
    end if;
    insert into taken_back (business, type, id, n, why, person, via) values (here(), kind, rid, at_n, reason, me(), through()) on conflict do nothing;
  end
$$;
-- No policy and no grant: it is read and written through the functions above, and by nothing else.
alter table taken_back enable row level security;

-- Columns are named one by one, which also keeps back Postgres's own (where a row lies tells how many lie before it).
revoke execute on all functions in schema public from public;
grant execute on function sign_in(text, text), who(), me(), here(), through(), present(), types(text), i_can(text, text), mine_to_decide(text, text, text), change(text, text, int, json, jsonb, text, jsonb, text, boolean), decide(uuid, boolean, text, json, int, text, text, jsonb), withdraw(uuid, text), draft_reads(uuid), drafted_from(uuid), newest(text, text), shaken(text, text) to naive_app;
grant execute on function run_ended(uuid, json) to naive_app;
grant execute on function take_back(text, text, int, text), gone(text, text, int) to naive_app;
grant select (id, name) on business, person to naive_app;
grant select (business, person, role, since, until) on member to naive_app;
grant select (business, role, type, can) on role_right to naive_app;
grant select (business, type) on gated to naive_app;
grant select (business, type, id, n, value, person, via, approved, alone, draft, task, despite, at) on version to naive_app;
grant select (business, type, id, n, on_type, on_id, on_n) on rests_on to naive_app;
grant select (run, business, name, version, reads, person, opened, closed, waits, answer, again, rerun, ended), insert (business, name, version, reads, person, rerun), update (closed, waits, answer, again) on run to naive_app;
grant select (business, run, step, attempt, process, engine, model, tokens_in, tokens_out, estimate, request, at), insert (business, run, step, attempt, process, engine, model, tokens_in, tokens_out, estimate, request) on cost_entry to naive_app;
grant select (draft, business, type, id, task, base, value, asks, rev, paths, person, via, at, verdict, decided_by, decided_at, why) on draft to naive_app;
grant select (business, task, type, id, n, answer, person, via, at), insert (business, task, type, id, n, answer, person, via) on answer to naive_app;
grant select (business, task, inputs, person, via, at), insert (business, task, inputs, person, via) on task_done to naive_app;
grant select (document, business, title, reader, body, sha256, reads, person, via, at), insert (business, title, reader, body, sha256, reads, person, via) on document to naive_app;

-- The owner's own connection obeys the policies on `version` too, so a stolen owner password reads no business
-- record and counts no hidden row. A policy grants no privilege, so naive_app, which holds no insert on this table,
-- still cannot write a row by hand; the functions below, which run as the owner, still can.
alter table version force row level security;
create policy written_by_the_functions on version for insert with check (true);
-- The engine's own write path marks itself for the length of its transaction, so it can read across a business while
-- an ordinary read stays held to what the person signed in may see. Anyone can set the mark, and naive_app may select
-- from this table, so the policy is only for the role that owns the tables, which the functions run as.
create policy the_engine_reading on version for select to current_user using (current_setting('naive.engine', true) = 'yes');
create policy changed_by_the_functions on version for update using (true) with check (true);
