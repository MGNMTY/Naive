-- A person's sign-in at an outside service, and every change Naive makes there for a business
-- (docs/master/C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md, EE-553).
-- Loaded after ./tables.sql, under the same rule: naive_app writes none of these tables itself. The functions here
-- check who asks. Proved in ../../engine/connections/connections-test.ts.
-- The status of a connection is in its record (`connection`) and nowhere else. Once a
-- person was asked to sign in, only the functions below move it, and taking the record back ends it.

-- The three tables are named `outside_`, because a record type's own table has the plain name, such as `permit`.

-- Whose sign-in a connection is, and where. `ref` is the one word the vendor is told about it, so no business and no
-- person is named there. The account itself, such as a mailbox's address, is kept only as a keyed hash.
create table outside_account (
  business text not null references business, connection text not null, service text not null, person text not null references person,
  ref uuid not null unique default gen_random_uuid(),
  outside text unique, -- the vendor's own id of the sign-in; null before there is one, and once it was deleted there
  failed_why text, -- why it is failing; signing in clears it
  account_hash text, link_until timestamptz not null,
  primary key (business, connection)
);
-- A person's yes to one change, exactly as they saw it. The newest one counts.
create table outside_permit (
  business text not null references business, key text not null, connection text not null, job text not null, covers text not null,
  person text not null references person, at timestamptz not null default clock_timestamp(),
  primary key (business, key, at), foreign key (business, connection) references outside_account
);
-- One try of one change, written before it leaves. `key` names the change, and `call` this try of it, which is also
-- the key that goes along to the vendor. `outcome` holds the tool's ids, never words or an address.
create table outside_call (
  call uuid primary key default gen_random_uuid(), business text not null references business, key text not null check (key <> ''), n int not null check (n > 0),
  connection text not null, job text not null, person text not null references person, via text,
  input text not null, covers text, -- hashes of what was asked for, and of what a person said yes to when it needed one
  at timestamptz not null default clock_timestamp(),
  lands_by timestamptz not null, -- after this Naive takes it that the call can no longer land
  state text not null default 'calling' check (state in ('calling', 'unclear', 'done', 'failed')),
  outcome jsonb, why text, again boolean not null default false, -- again: it counts as not done, and may be tried again
  settled_by text references person, ended timestamptz, -- settled_by: the person who looked
  unique (business, key, n), foreign key (business, connection) references outside_account,
  check ((state in ('done', 'failed')) = (ended is not null)), check ((state = 'done') = (outcome is not null))
);

-- What a person would recognize, such as an address, as a word nobody can guess it back from.
create function keyed(words text) returns text language sql stable security definer set search_path = public, pg_temp as $$
  select encode(sha256(k || sha256(k || convert_to(words, 'UTF8'))), 'hex') from seal
$$;
create function connection_now(cid text) returns version language sql stable security definer set search_path = public, pg_temp as $$
  select v from version v where v.business = here() and v.type = 'connection' and v.id = cid
    and not exists (select 1 from taken_back t where t.business = v.business and t.type = v.type and t.id = v.id and t.n = v.n)
    and v.n = (select max(n) from version x where x.business = v.business and x.type = v.type and x.id = v.id)
$$;
-- Whether nothing goes over a connection ever again: a person ended it, or took its record back.
create function connection_over(cid text) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((connection_now(cid)).value ->> 'status', 'revoked') = 'revoked'
$$;
-- Moves a connection's status, and nothing else in its record.
create function move_connection(cid text, to_status text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare v version := connection_now(cid);
  begin
    perform set_config('naive.connecting', sealed('connecting ' || cid), true);
    perform keep('connection', cid, v.n + 1, (v.value::jsonb || jsonb_build_object('status', to_status))::json, null, true, false, null, null);
    perform set_config('naive.connecting', '', true);
  end
$$;
-- The status of a connection a person was asked to sign in to moves by signing in, by ending it, or when the
-- service refuses the sign-in or it is another account's, and never by writing its record. What it may do, and which acts wait for a yes, only its owner
-- changes, in person: else an assistant could take the yes away before the sign-in. A connection nobody was asked to
-- sign in to has no account here, so nothing is reached through it, and its record moves as every record does: an
-- assistant's `connected` waits for a person.
create function status_guard() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  declare was text; a outside_account; now json := (connection_now(new.id)).value;
  begin
    if new.type <> 'connection' or current_setting('naive.connecting', true) = sealed('connecting ' || new.id) then return new; end if;
    select * into a from outside_account x where x.business = new.business and x.connection = new.id;
    if a.connection is null then return new; end if;
    -- One whose record was taken back is over, so nobody writes it back.
    was := coalesce(now ->> 'status', 'revoked');
    if coalesce(new.value ->> 'status', 'declared') <> was then
      perform refuse('grants-reach', format('the status of connection %s is moved by what happens to its sign-in, never by writing it', new.id));
    end if;
    if (through() is not null or a.person <> me()) and ((new.value -> 'access')::jsonb, (new.value -> 'actions')::jsonb) is distinct from ((now -> 'access')::jsonb, (now -> 'actions')::jsonb) then
      perform refuse('grants-reach', format('only the owner of connection %s changes what it may do and what waits for a yes, in person', new.id));
    end if;
    return new;
  end
$$;
create trigger status_guard before insert on version for each row execute function status_guard();
create trigger status_guard before insert on draft for each row execute function status_guard();

-- A person asks to sign in. Gives the connection they have for this service while it is not connected, or declares one with
-- the words in `terms`.
create function connect_ask(for_service text, terms json) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
  declare a outside_account; cid text; v version;
  begin
    perform hold_still();
    if through() is not null then perform refuse('person-only', format('only a person signs in to %s, and this connection is %s''s', for_service, through())); end if;
    if not i_can('write', 'connection') then perform refuse('no-right', format('%s may not connect a service here', me())); end if;
    perform pg_advisory_xact_lock(hashtextextended(here() || ' connect ' || for_service, 0));
    select x.* into a from outside_account x where x.business = here() and x.service = for_service and x.person = me()
      and coalesce((connection_now(x.connection)).value ->> 'status', 'revoked') <> 'revoked' order by x.link_until desc limit 1;
    if a.connection is null then
      -- The first number that no connection has, because somebody may have written one down under any name.
      select format('%s-%s', for_service, min(k)) into cid from generate_series(1, (select count(*) + 1 from version x where x.business = here() and x.type = 'connection' and x.n = 1)) k
        where not exists (select 1 from version x where x.business = here() and x.type = 'connection' and x.id = format('%s-%s', for_service, k));
      perform keep('connection', cid, 1, (terms::jsonb || jsonb_build_object('id', cid, 'status', 'declared'))::json, '[]', true, false, null, null);
      insert into outside_account (business, connection, service, person, link_until) values (here(), cid, for_service, me(), clock_timestamp()) returning * into a;
    end if;
    v := connection_now(a.connection);
    -- A link could bring in another account behind a sign-in that is in use, so a connected one gets none.
    if v.value ->> 'status' = 'connected' then perform refuse('connected-already', format('%s is connected already. End connection %s to sign in with another account.', for_service, a.connection)); end if;
    return jsonb_build_object('connection', a.connection, 'ref', a.ref, 'outside', a.outside, 'status', v.value ->> 'status');
  end
$$;
-- Until when the link they were given works.
create function connect_link(cid text, works_until timestamptz) returns void language sql security definer set search_path = public, pg_temp as $$
  update outside_account set link_until = works_until where business = here() and connection = cid and person = me() and through() is null
$$;
-- What to look for at the vendor, and whether the link has run out. Nothing for somebody else's connection.
create function sign_in_asked(cid text) returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('ref', ref, 'over', link_until <= clock_timestamp(), 'ended', coalesce((connection_now(cid)).value ->> 'status', 'revoked') = 'revoked') from outside_account where business = here() and present() and connection = cid and person = me()
$$;
-- The person came back signed in. `outside_id` and `address` are what the vendor and the tool say, read by our server.
create function connect_done(cid text, outside_id text, address text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare a outside_account; now_status text;
  begin
    perform hold_still();
    if through() is not null then perform refuse('person-only', 'only a person connects a service'); end if;
    select * into a from outside_account x where x.business = here() and x.connection = cid and x.person = me() for update;
    if a.connection is null then perform refuse('no-connection', format('no connection %s of %s', cid, me())); end if;
    now_status := (connection_now(cid)).value ->> 'status';
    if now_status is null or now_status = 'revoked' then perform refuse('connection-ended', format('connection %s was ended. Connect again to make a new one.', cid)); end if;
    if a.account_hash is not null and a.account_hash <> keyed(lower(address)) then
      perform refuse('another-account', format('this is not the account that connection %s was made with. Sign in to that one, or end the connection and make a new one.', cid));
    end if;
    update outside_account set outside = outside_id, account_hash = keyed(lower(address)), failed_why = null where business = here() and connection = cid;
    if now_status <> 'connected' then perform move_connection(cid, 'connected'); end if;
  end
$$;
-- The service refuses the sign-in, or it is another account's, and `because` says so in our own words. Signing in again clears it.
create function connect_failed(cid text, because text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    perform hold_still();
    perform 1 from outside_account x where x.business = here() and x.connection = cid and x.person = me() and x.outside is not null for update;
    if not found or (connection_now(cid)).value ->> 'status' is distinct from 'connected' then return; end if;
    update outside_account set failed_why = because where business = here() and connection = cid;
    perform move_connection(cid, 'failing');
  end
$$;
-- A person ends it: its owner, or somebody who may approve everything, such as when the owner has left. It never comes back.
create function connect_end(cid text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare a outside_account; now_status text;
  begin
    perform hold_still();
    if through() is not null then perform refuse('person-only', 'only a person ends a connection'); end if;
    select * into a from outside_account x where x.business = here() and x.connection = cid and (x.person = me() or i_can('approve', '*')) for update;
    if a.connection is null then perform refuse('no-connection', format('no connection %s that %s may end', cid, me())); end if;
    now_status := (connection_now(cid)).value ->> 'status';
    if now_status in ('connected', 'failing') then perform move_connection(cid, 'revoked'); end if;
    if now_status = 'declared' then perform refuse('not-connected', format('connection %s was never signed in, so there is nothing to end', cid)); end if;
  end
$$;
-- Sign-ins the vendor still holds for connections that are over, and the note that one was deleted there.
create function connect_left() returns table (connection text, service text, outside text) language sql stable security definer set search_path = public, pg_temp as $$
  select a.connection, a.service, a.outside from outside_account a where a.business = here() and present() and a.outside is not null and connection_over(a.connection)
$$;
create function connect_forgot(cid text) returns void language sql security definer set search_path = public, pg_temp as $$
  update outside_account a set outside = null where a.business = here() and present() and a.connection = cid and connection_over(cid)
$$;

-- Why a job may not run over a connection now, or nothing. The connection's record says which jobs it may do.
create function must_reach(a outside_account, asked_job text, verb text) returns void language plpgsql stable security definer set search_path = public, pg_temp as $$
  declare v json := (connection_now(a.connection)).value;
  begin
    if a.connection is null or a.person <> me() then perform refuse('connection-missing', format('%s has no such connection. Its owner alone uses it.', me())); end if;
    if v ->> 'status' is distinct from 'connected' then perform refuse('connection-missing', format('connection %s is %s, and only a connected one is reached', a.connection, coalesce(v ->> 'status', 'gone'))); end if;
    if not exists (select 1 from json_array_elements(v -> 'access' -> verb) x where x ->> 'what' = asked_job) then perform refuse('not-allowed', format('connection %s may not do %s', a.connection, asked_job)); end if;
  end
$$;
-- Where a read goes. A read leaves no row.
create function read_begin(cid text, asked_job text) returns text language plpgsql stable security definer set search_path = public, pg_temp as $$
  declare a outside_account;
  begin
    if not present() then perform refuse('no-access', 'this connection''s key is not known'); end if;
    select * into a from outside_account x where x.business = here() and x.connection = cid;
    perform must_reach(a, asked_job, 'reads');
    return a.outside;
  end
$$;
-- A person says yes to one change as they saw it: `sees` is the hash of exactly that.
create function permit_change(for_key text, cid text, asked_job text, sees text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    perform hold_still();
    if through() is not null then perform refuse('person-only', 'only a person says yes to this'); end if;
    if not exists (select 1 from outside_account x where x.business = here() and x.connection = cid and x.person = me()) then perform refuse('no-connection', format('no connection %s of %s', cid, me())); end if;
    insert into outside_permit (business, key, connection, job, covers, person) values (here(), for_key, cid, asked_job, keyed(sees), me());
  end
$$;
-- How a change stands, as the one asking may know it: its newest try, and whether it is the change they mean by `asks`.
-- It names the sign-in only while the connection is connected, so nobody looks in a mailbox that is not used any more.
create function call_stands(for_key text, asks text) returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('call', c.call, 'connection', c.connection, 'job', c.job, 'state', c.state, 'over', c.lands_by <= clock_timestamp(), 'at', c.at, 'lands_by', c.lands_by, 'outcome', c.outcome, 'why', c.why, 'again', c.again, 'same', c.input = keyed(asks), 'outside', case when (connection_now(c.connection)).value ->> 'status' = 'connected' then a.outside end)
  from outside_call c join outside_account a using (business, connection) where c.business = here() and present() and c.person = me() and c.key = for_key order by c.n desc limit 1
$$;
-- Writes the record of a change before it leaves, or says how the same change already stands.
-- `lands_within` is how long a call is taken to be able to land.
create function call_begin(for_key text, cid text, asked_job text, asks text, sees text, lands_within interval) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
  declare a outside_account; last outside_call; made outside_call; yes outside_permit; act json;
  begin
    perform hold_still();
    perform pg_advisory_xact_lock(hashtextextended(here() || ' change ' || for_key, 0));
    select * into a from outside_account x where x.business = here() and x.connection = cid;
    select * into last from outside_call c where c.business = here() and c.key = for_key order by c.n desc limit 1;
    if last.call is not null and last.person <> me() then perform refuse('connection-missing', format('%s belongs to somebody else', for_key)); end if;
    if last.call is not null and (last.state <> 'failed' or not last.again and last.input = keyed(asks) and last.covers is not distinct from keyed(sees)) then
      if (last.connection, last.job, last.input) is distinct from (cid, asked_job, keyed(asks)) then perform refuse('key-used', format('%s already names another change', for_key)); end if;
      return jsonb_build_object('stands', call_stands(for_key, asks));
    end if;
    perform must_reach(a, asked_job, 'writes');
    if types('write') = '{}' then perform refuse('no-right', format('%s may not change anything here', me())); end if;
    -- What the record does not name as an act, and every act it says a person approves, waits for a yes to exactly this.
    select x into act from json_array_elements((connection_now(cid)).value -> 'actions') x where x ->> 'id' = asked_job;
    if act is null or act ->> 'approval' is not null or act ->> 'kind' in ('send', 'payment', 'signature') then
      select * into yes from outside_permit p where p.business = here() and p.key = for_key and p.connection = cid and p.job = asked_job order by p.at desc limit 1;
      if yes.key is null then perform refuse('needs-a-yes', format('%s waits for a person''s yes', for_key)); end if;
      if yes.covers is distinct from keyed(sees) then perform refuse('changed-since', format('%s is not what the person said yes to. Ask them again.', for_key)); end if;
    end if;
    insert into outside_call (business, key, n, connection, job, input, covers, person, via, lands_by) values (here(), for_key, coalesce(last.n, 0) + 1, cid, asked_job, keyed(asks), keyed(sees), me(), through(), clock_timestamp() + lands_within) returning * into made;
    return jsonb_build_object('go', made.call, 'outside', a.outside);
  end
$$;
-- How a try ended. One that has ended stays as it is.
create function call_end(which uuid, to_state text, result jsonb, reason text, may_again boolean) returns void language sql security definer set search_path = public, pg_temp as $$
  update outside_call set state = to_state, outcome = case when to_state = 'done' then coalesce(result, '{}') end, why = reason, again = may_again and to_state = 'failed', ended = case when to_state in ('done', 'failed') then clock_timestamp() end
  where call = which and business = here() and person = me() and present() and state in ('calling', 'unclear') and to_state in ('unclear', 'done', 'failed')
$$;
-- A person says what they saw of a call that is still open. Taken only after `lands_by`.
create function call_looked(which uuid, it_is_there boolean) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare c outside_call;
  begin
    perform hold_still();
    if through() is not null then perform refuse('person-only', 'only a person looks for Naive'); end if;
    select * into c from outside_call x where x.call = which and x.business = here() and (x.person = me() or i_can('approve', '*')) for update;
    if c.call is null or c.state not in ('calling', 'unclear') then perform refuse('not-unclear', 'nothing here waits for a person to look'); end if;
    if c.lands_by > clock_timestamp() then perform refuse('too-early', format('it may still arrive until %s', c.lands_by)); end if;
    update outside_call set state = case when it_is_there then 'done' else 'failed' end, outcome = case when it_is_there then '{}'::jsonb end, why = 'a person looked', again = not it_is_there, settled_by = me(), ended = clock_timestamp() where call = which;
  end
$$;

alter table outside_account enable row level security; create policy see on outside_account for select using (business = (select here()) and (person = (select me()) or (select i_can('read', '*'))));
alter table outside_permit enable row level security;  create policy see on outside_permit for select using (business = (select here()) and (person = (select me()) or (select i_can('read', '*'))));
alter table outside_call enable row level security;    create policy see on outside_call for select using (business = (select here()) and (person = (select me()) or (select i_can('read', '*'))));

revoke execute on function keyed(text), connection_now(text), connection_over(text), move_connection(text, text), status_guard(), must_reach(outside_account, text, text), connect_ask(text, json), connect_link(text, timestamptz), sign_in_asked(text), connect_done(text, text, text), connect_failed(text, text), connect_end(text), connect_left(), connect_forgot(text), read_begin(text, text), permit_change(text, text, text, text), call_stands(text, text), call_begin(text, text, text, text, text, interval), call_end(uuid, text, jsonb, text, boolean), call_looked(uuid, boolean) from public;
grant execute on function connect_ask(text, json), connect_link(text, timestamptz), sign_in_asked(text), connect_done(text, text, text), connect_failed(text, text), connect_end(text), connect_left(), connect_forgot(text), read_begin(text, text), permit_change(text, text, text, text), call_stands(text, text), call_begin(text, text, text, text, text, interval), call_end(uuid, text, jsonb, text, boolean), call_looked(uuid, boolean) to naive_app;
grant select (business, connection, service, person, link_until, failed_why) on outside_account to naive_app;
grant select (business, key, connection, job, person, at) on outside_permit to naive_app;
grant select (business, call, key, n, connection, job, person, via, at, lands_by, state, outcome, why, again, settled_by, ended) on outside_call to naive_app;
