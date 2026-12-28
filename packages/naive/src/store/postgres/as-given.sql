-- What a worker, a signing key, a raw source, a hand-off's brief and a time box keep, for a person too, and what is never made active here because
-- these tables cannot judge it: a signing key and a role's permissions. The other rules are those of a business folder, in
-- ../../engine/agents/workers.ts, ../../engine/kinds/signing-key.ts, ../../router/raw-source.ts, ../../router/router.ts and
-- ../../engine/time-box-span.ts, in their words or close to them.
-- as-given-test.ts holds the two to one answer, and handoff-brief-test.ts the brief. `change` and `decide` ask `not_as_given`.

-- Whether a pattern of routes lies within another: `*` is one step of a route, `**` any number of them.
create function lies_within(child text, parent text) returns boolean language sql immutable set search_path = public, pg_temp as $$
  select replace(child, '*', 'x') ~ ('^' || replace(replace(replace(replace(replace(regexp_replace(parent, '([.+^${}()|\[\]\\])', '\\\1', 'g'),
    '**/', E'\x02'), '**', E'\x01'), '*', '[^/]*'), E'\x02', '(?:[^/]+/)*'), E'\x01', '.*') || '$')
$$;
create function first_moved(was jsonb, now jsonb, fields text[]) returns text[] language sql immutable set search_path = public, pg_temp as $$
  select array_agg(f order by n) from unnest(fields) with ordinality u(f, n) where was -> f is distinct from now -> f
$$;
-- A moment as a number, or null when the text is none. A day with no hour begins at midnight UTC.
create function moment(v text) returns timestamptz language plpgsql immutable set search_path = public, pg_temp set timezone = 'UTC' as $$
  begin
    if v !~ '^\d{4}-\d{2}-\d{2}(T.*)?$' then return null; end if;
    return v::timestamptz;
  exception when others then return null;
  end
$$;

-- What is wrong with a change to one of these, or null. A box that names neither end is the schema's to refuse.
create function not_as_given(kind text, rid text, was jsonb, now jsonb) returns text language plpgsql immutable set search_path = public, pg_temp as $$
  declare moved text[]; wider text;
  begin
    if kind = 'time-box' then return case when not now ?| '{starts,ends}' or moment(now ->> 'starts') < moment(now ->> 'ends') then null
      else format('a time box must end after it starts: %s is not after %s', case when now ? 'ends' then coalesce(now ->> 'ends', 'null') else 'undefined' end, case when now ? 'starts' then coalesce(now ->> 'starts', 'null') else 'undefined' end) end; end if;
    if kind = 'handoff' and now ? 'brief_text' and (jsonb_typeof(now -> 'brief_text') <> 'string' or now ->> 'brief_text' !~ '\S') then return 'brief_text is the handoff''s Markdown brief as a string, with text'; end if;
    if was is null then return null; end if;
    if kind = 'handoff' and coalesce(was ->> 'claimed_by', '') <> '' and was -> 'brief_text' is distinct from now -> 'brief_text' then
      return format('%s is claimed by %s, so its brief stays as it was claimed', rid, was ->> 'claimed_by'); end if;
    if kind in ('raw-source', 'raw-text', 'raw-dump', 'idea-dump', 'triage') and was <> now then return format('%s is raw and immutable: add a new capture, do not edit this one', rid); end if;
    if kind = 'worker' then
      if was ->> 'status' = 'ended' then return format('%s has ended and stays as it ended: deploy a new worker', rid); end if;
      moved := first_moved(was, now, '{id,role,mode,level,sponsor,started_at,deployed_by,task,skills,plan,team,element}');
      if moved is not null then return format('%s keeps the %s it was deployed with: deploy a new worker instead', rid, array_to_string(moved, ', ')); end if;
      select string_agg(c.v #>> '{}', ', ' order by c.n) into wider from jsonb_array_elements(items(now -> 'writes')) with ordinality c(v, n)
        where jsonb_typeof(c.v) = 'string' and not exists (select 1 from jsonb_array_elements(items(was -> 'writes')) p where jsonb_typeof(p) = 'string' and lies_within(c.v #>> '{}', p #>> '{}'));
      if wider is not null then return format('%s''s writes never widen: %s is not in what it was given', rid, wider); end if;
    elsif kind = 'signing-key' then
      moved := first_moved(was, now, '{id,holder,alg,public_key,proposed_at,expires}');
      if moved is not null then return format('%s''s %s never changes once written: a new key is a new record (naive keys new)', rid, moved[1]); end if;
      if was ->> 'status' = 'revoked' and was <> now then return format('%s was revoked and stays revoked: make a new key (naive keys new)', rid); end if;
      if was ->> 'status' is not distinct from now ->> 'status' then
        if was -> 'activated' is distinct from now -> 'activated' then return format('%s''s activation is written by the activation and never after', rid); end if;
        if was -> 'revoked' is distinct from now -> 'revoked' then return format('%s''s revocation is written by the revocation and never after', rid); end if;
      elsif now ->> 'status' = 'active' then return format('%s is not made active here: a key signs its activation, and these tables check no signature', rid); end if;
    -- No permissions stand active here, so none are widened either. Whoever lets them be made active holds an active one to its reach.
    elsif kind = 'permission' and now ->> 'status' = 'active' then
      return format('%s''s permissions are not made active here: these tables hold neither the reach the role has nor what the founder handed over, so nothing says whether they ask for more', rid);
    end if;
    return null;
  end
$$;
-- The name of another raw source that already holds this text, or null. Two that arrive at once are looked at one by one.
create function held_already(kind text, rid text, now jsonb) returns text language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if kind <> 'raw-source' or says_nothing(now -> 'sha256') then return null; end if;
    perform pg_advisory_xact_lock(hashtextextended('raw-source/' || here(), 0));
    return (select format('raw/sources/%s already holds this text', min(v.id)) from version v where v.business = here() and v.type = 'raw-source' and v.id <> rid and not is_back(v) and v.value::jsonb -> 'sha256' = now -> 'sha256' having count(*) > 0);
  end
$$;
