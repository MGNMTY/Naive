-- What waits to go live, and for what, as in a business folder (../../engine/live-after.ts, EE-700): a strategy document is
-- drafted at any time, and it goes live only once there is a test plan. `change` and `decide` ask this at the moment a record
-- would go live: an AI's waits as a draft until then, and a person makes theirs live anyway by saying why, which the
-- version keeps. `record_type.live_after` says which record types wait. A wait that a business took off for itself in
-- naive.config.json is not kept here: not built. live-after-test.ts holds the tables and a folder to one answer.
-- `live_wait` marks itself as the engine, so the answer is the same for a person who may not see what is waited for.

-- What a record of this kind with these words still waits for, as {why, missing}, or null when it may go live.
create function live_wait(kind text, v jsonb) returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
  declare w jsonb := (select t.live_after from record_type t where t.type = kind); runs jsonb;
  begin
    -- A record that is only proposed, or that does not say where it stands, is not live yet.
    if w is null or w ? 'open_at' and coalesce(v ->> 'status', w ->> 'open_at') = w ->> 'open_at' then return null; end if;
    perform set_config('naive.engine', 'yes', true);
    -- It holds while the business runs the function that writes what is waited for. While the business has no record of its
    -- own, nothing says which functions it runs, and every one counts.
    select coalesce(b.value::jsonb -> 'departments', '[]') into runs
      from (select * from version x where x.business = here() and x.type = 'venture' and x.id = here() order by x.n desc limit 1) b where not is_back(b);
    if not coalesce(runs ? split_part(w ->> 'place', '/', 1), true) then return null; end if;
    if exists (select 1 from (select distinct on (x.id) x.* from version x where x.business = here() and x.type = w ->> 'type' order by x.id, x.n desc) x where not is_back(x)) then return null; end if;
    return jsonb_build_object('missing', jsonb_build_array('record ' || (w ->> 'place')), 'why', format('%s may be drafted at any time, but it goes live only once there is a test plan, and the test plan is missing: %s (%s)', kind,
      case when exists (select 1 from draft d where d.business = here() and d.type = w ->> 'type' and d.verdict is null)
        then format('%s is written and waits for a person: read it, then accept it or say no', w ->> 'place')
        else format('no record is live at %s: write it, and a person accepts it if it has to be approved', w ->> 'place') end, w ->> 'decision'));
  end
$$;
-- Refuses to make a person's record live while it waits, or gives back why they do it anyway: null when nothing is in the way.
create function live_despite(kind text, v jsonb, despite text) returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
  declare held jsonb := live_wait(kind, v);
  begin
    if held is null then return null; end if;
    if btrim(coalesce(despite, '')) = '' then perform refuse('live-after', format('%s. Say why to make it live anyway: the reason is kept with it.', held ->> 'why')); end if;
    return jsonb_build_object('why', btrim(despite), 'missing', held -> 'missing');
  end
$$;
revoke execute on function live_wait(text, jsonb), live_despite(text, jsonb, text) from public;
grant execute on function live_wait(text, jsonb) to naive_app;
