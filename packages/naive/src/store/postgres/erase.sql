-- PROPOSED, not part of ./tables.sql yet: really erases what the records say about a person.
-- Versions are never changed, except here. Only the tables' owner may run it, because only a person decides it: no
-- connection of the app or of an AI can. Afterwards the old bytes must go too: `emptyFiles` in ./erased-files.ts writes
-- every table of the records anew, and is asked again until it no longer refuses. Postgres keeps an old row while a transaction that
-- was open at the erasing is still open, a write in any database of the server or a read in this one. So the erasing is
-- finished when `erased.left_files_at` says since when, and not before.
-- The write-ahead log and the backups still hold them until they run out (on Neon, the history window), so that
-- window is the honest answer to "when is it gone". Proved in ./rights-test.ts and
-- ./erased-files-test.ts.

-- What was erased where, and who asked, but never the words. A version named here is no longer word for word what was approved.
-- `tx` is the transaction that erased it, and `left_files_at` stays empty until the words have left the files.
create table erased (business text not null references business, at timestamptz not null default clock_timestamp(), asked_by text not null, place text not null, id text not null, n int,
  tx xid8 not null default pg_current_xact_id(), left_files_at timestamptz);
alter table erased enable row level security;

-- Takes words (a name, an address, a sentence) out of every version, draft, answer and document of a business. With a
-- record named, everything that record ever said goes instead. Gives back each place, and each id that holds the words:
-- an id is a key other rows point at, so it is never rewritten, and an id must therefore never hold a person's name.
create function erase(biz text, asker text, words text[], kind text default null, rid text default null) returns table (place text, id text, n int, still_there boolean)
language plpgsql set search_path = public, pg_temp as $$
  declare w text; inside text;
  begin
    -- `version` is forced, so even the owner obeys its policies. Erasing has to reach every row of this business,
    -- so it marks itself as the engine for the length of its own transaction, as the write path does.
    perform set_config('naive.engine', 'yes', true);
    if exists (select 1 from unnest(words) x where length(trim(x)) < 3) then raise exception 'words this short would tear up other words'; end if;
    create temp table hit (place text, id text, n int) on commit drop;
    if rid is not null then
      with u as (update version v set value = '{"erased": true}' where v.business = biz and v.type = kind and v.id = rid returning v.id, v.n) insert into pg_temp.hit select kind, u.id, u.n from u;
      with u as (update draft d set value = '{"erased": true}', why = null where d.business = biz and d.type = kind and d.id = rid returning d.draft) insert into pg_temp.hit select 'draft', u.draft::text, null from u;
    end if;
    foreach w in array words loop
      inside := substr(to_jsonb(w)::text, 2, length(to_jsonb(w)::text) - 2); -- as it is written inside a JSON value
      with u as (update version v set value = replace(v.value::jsonb::text, inside, '[erased]')::json where v.business = biz and position(inside in v.value::jsonb::text) > 0 returning v.type, v.id, v.n) insert into pg_temp.hit select u.type, u.id, u.n from u;
      with u as (update draft d set value = replace(d.value::jsonb::text, inside, '[erased]')::json, why = replace(d.why, w, '[erased]')
        where d.business = biz and (position(inside in d.value::jsonb::text) > 0 or position(w in d.why) > 0) returning d.draft) insert into pg_temp.hit select 'draft', u.draft::text, null from u;
      with u as (update answer a set answer = replace(a.answer, w, '[erased]') where a.business = biz and position(w in a.answer) > 0 returning a.type, a.id, a.n) insert into pg_temp.hit select 'answer', u.type || ' ' || u.id, u.n from u;
      -- The fingerprint goes with the words: kept, it would let anybody test a guess at them.
      with u as (update document d set title = replace(d.title, w, '[erased]'), reader = replace(d.reader, w, '[erased]'), body = replace(d.body, w, '[erased]'), sha256 = encode(sha256(convert_to(replace(d.body, w, '[erased]'), 'UTF8')), 'hex')
        where d.business = biz and position(w in d.title || chr(10) || d.reader || chr(10) || d.body) > 0 returning d.document) insert into pg_temp.hit select 'document', u.document::text, null from u;
    end loop;
    insert into erased (business, asked_by, place, id, n) select distinct biz, asker, h.place, h.id, h.n from pg_temp.hit h;
    return query select distinct h.place, h.id, h.n, false from pg_temp.hit h
      union all select distinct v.type, v.id, null::int, true from version v, unnest(words) x where v.business = biz and position(lower(x) in lower(v.id)) > 0;
  end
$$;
revoke execute on function erase(text, text, text[], text, text) from public;
