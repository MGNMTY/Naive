-- Who may write a hand-off, the words of a goal and the pages a record cites, by whatever door. The rules are those of a
-- business folder, in ../../router/handoff-claim.ts, ../../engine/goals.ts and ../../engine/prerequisites.ts, in the same words.
-- whose-work-test.ts holds the two to one answer. `change` asks `not_theirs` before a version or a draft is kept. A person may write any of them.

-- The names of the fields that differ between two records, whichever of the two has them.
create function changed_fields(was jsonb, now jsonb) returns text[] language sql immutable set search_path = public, pg_temp as $$
  select coalesce(array_agg(k order by k collate "C"), '{}') from (select jsonb_object_keys(was) k union select jsonb_object_keys(now)) x where was -> k is distinct from now -> k
$$;
create function without_fields(fields text[], known text[]) returns text[] language sql immutable set search_path = public, pg_temp as $$
  select coalesce(array_agg(f order by n), '{}') from unnest(fields) with ordinality u(f, n) where not f = any(known)
$$;

-- Why an agent's write of a hand-off is refused, or null. `actor` is the role it acts as, and `who` the run it writes in,
-- or its role outside one: that is the name a claim carries.
create function handoff_refusal(rid text, was jsonb, now jsonb, actor text, who text) returns text language plpgsql immutable set search_path = public, pg_temp as $$
  declare
    progress constant text[] := '{status,evidence,pr,escalations,lesson,attempts}'; verify constant text[] := '{verification,status,claimed_by,attempts}';
    req text := coalesce(nullif(was ->> 'requested_by', ''), was ->> 'requested_by', now ->> 'requested_by'); stands text := now ->> 'status'; fields text[]; extra text[]; v jsonb := now -> 'verification';
  begin
    if coalesce(req, '') = '' then return null; end if;
    if coalesce(was ->> 'requested_by', '') <> '' then
      if now ->> 'requested_by' is distinct from was ->> 'requested_by' then return format('%s was requested by %s; requested_by does not change', rid, was ->> 'requested_by'); end if;
    else
      if actor <> coalesce(now ->> 'requested_by', '') then return format('an agent writes a handoff only as its requester: requested_by is %s, and %s is acting', now ->> 'requested_by', actor); end if;
      if was is null then return case when now ? 'claimed_by' or coalesce(stands, '') not in ('draft', 'ready')
        then format('a new handoff is draft or ready and unclaimed; the role it names claims it with the claim action on operations/handoff/%s', rid) end; end if;
    end if;
    fields := changed_fields(was, now);
    if coalesce(was ->> 'claimed_by', '') = '' then
      if actor is distinct from req then return format('only its requester %s writes %s before it is claimed, not %s', req, rid, coalesce(actor, 'an agent with no role')); end if;
      if 'claimed_by' = any(fields) or coalesce(stands, '') not in ('draft', 'ready') then return format('%s is claimed only through the claim action on operations/handoff/%s, which the role %s takes', rid, rid, coalesce(was ->> 'role', 'undefined')); end if;
      return null;
    end if;
    if who = was ->> 'claimed_by' then
      if 'verification' = any(fields) then return format('%s claimed %s and may not verify its own work: %s verifies it', who, rid, req); end if;
      extra := without_fields(fields, progress);
      if extra <> '{}' then return format('the claimant of %s writes only progress and evidence (%s), not %s', rid, array_to_string(progress, ', '), array_to_string(extra, ', ')); end if;
      if 'status' = any(fields) and coalesce(stands, '') not in ('in-progress', 'escalated', 'done') then return format('the claimant of %s moves it to in-progress, escalated or done, not %s', rid, stands); end if;
      return null;
    end if;
    if actor = req then
      extra := without_fields(fields, verify);
      if extra <> '{}' then return format('the requester of %s writes only the verification and acceptance (%s), not %s: its claimant %s writes progress and evidence', rid, array_to_string(verify, ', '), array_to_string(extra, ', '), was ->> 'claimed_by'); end if;
      if 'verification' = any(fields) then
        if was ->> 'status' is distinct from 'done' then return format('%s is %s: its requester verifies it once its claimant has set it done', rid, was ->> 'status'); end if;
        if v ->> 'by' is distinct from req then return format('the verification of %s is by its requester %s, not %s', rid, req, coalesce(v ->> 'by', 'nobody named')); end if;
      end if;
      if ('status' = any(fields) or 'claimed_by' = any(fields)) and not (coalesce(stands, '') = 'ready' and not now ? 'claimed_by' and coalesce(v ->> 'outcome', '') = 'rework') then
        return format('the requester of %s sends it back only by recording verification outcome rework, setting status ready and clearing claimed_by', rid); end if;
      if v ->> 'outcome' = 'accepted' and stands is distinct from 'done' then return format('%s is accepted only while it is done', rid); end if;
      return null;
    end if;
    return format('%s is claimed by %s and was requested by %s: only the claimant writes progress and evidence, and only the requester writes the verification and acceptance, so %s may not write it', rid, was ->> 'claimed_by', req, coalesce(who, actor, 'this caller'));
  end
$$;

-- Why an agent's write of a goal is refused, or null: a person adopted the wording of one that is no longer proposed.
create function goal_refusal(rid text, was jsonb, now jsonb) returns text language sql immutable set search_path = public, pg_temp as $$
  select case when was is not null and coalesce(was ->> 'status', 'proposed') <> 'proposed' and e.edited is not null
    then format('%s is %s, so a person adopted its wording: an agent does not change %s. Write a new goal whose supersedes names %s, and a person supersedes this one with naive goals status %s superseded --superseded-by <new goal> --by <person>', rid, was ->> 'status', e.edited, rid, rid) end
  from (select string_agg(f, ', ' order by n) as edited from unnest('{statement,kind,value,end_state}'::text[]) with ordinality u(f, n) where coalesce(was -> f, 'null') <> coalesce(now -> f, 'null')) e
$$;

-- The records a process fills from Naive's own web search, and the process to ask instead. whose-work-test.ts holds it to
-- the `searches` of ../../functions/programs-facts.json.
create function searched() returns table (type text, process text) language sql immutable set search_path = public, pg_temp as $$
  values ('competitor', '1.1.1'), ('industry-anatomy', '1.1.1')
$$;
-- Why an assistant may not hand over the pages this cites, or null: nobody here looked for them (../../engine/prerequisites.ts,
-- `foreignLinksEffect`). A page the record names already passes, and so does what a run of a process writes.
create function pages(v jsonb) returns setof jsonb language sql immutable set search_path = public, pg_temp as $$
  select jsonb_path_query(v, '$.**.url ? (@.type() == "string" && @ like_regex "^https?://")')
$$;
create function foreign_pages(kind text, was jsonb, now jsonb) returns text language sql immutable set search_path = public, pg_temp as $$
  select format('Naive only uses its own search. Ask it to search instead. mentura_process with process %s does.', s.process)
    from searched() s where s.type = kind and exists (select pages(now) except select pages(was))
$$;

-- Why an agent may not write this, or null. An agent speaks as `program:<its role>`; the assistant of a person has no role.
create function not_theirs(kind text, rid text, was jsonb, now jsonb, via text, task text) returns text language sql immutable set search_path = public, pg_temp as $$
  select case when via is null then null when kind = 'goal' then goal_refusal(rid, was, now)
    when kind = 'handoff' then handoff_refusal(rid, was, now, a.actor, coalesce(case when task like 'run:%' then split_part(task, '/', 1) end, a.actor))
    when coalesce(task, '') not like 'run:%' then foreign_pages(kind, was, now) end
  from (select case when via like 'program:%' then substr(via, 9) end as actor) a
$$;
