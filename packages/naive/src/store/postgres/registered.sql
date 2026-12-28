-- What a registered test and a registered bet keep, whoever writes and by whatever door (EE-220, EE-221). The rules are
-- those of a business folder, in ../../engine/pre-registration.ts and ../../engine/bets.ts. registered-test.ts holds the
-- two to one answer. `change` and `decide` ask `not_as_registered` before a version or a draft is kept.

-- Whether a field says nothing, as a folder's rules read it.
create function says_nothing(v jsonb) returns boolean language sql immutable set search_path = public, pg_temp as $$
  select v is null or v in ('null', '""', 'false', '0', '[]', '{}')
$$;
create function items(v jsonb) returns jsonb language sql immutable set search_path = public, pg_temp as $$
  select case jsonb_typeof(v) when 'array' then v else '[]' end
$$;
-- The fields of `fields` that differ, and the lists of `lists` in which an entry already written changed or went.
create function moved_fields(was jsonb, now jsonb, fields text[], lists text[]) returns text language sql immutable set search_path = public, pg_temp as $$
  select string_agg(f, ', ') from (
    select f from unnest(fields) f where coalesce(was -> f, 'null') <> coalesce(now -> f, 'null')
    union all select f from unnest(lists) f where exists (select 1 from jsonb_array_elements(items(was -> f)) with ordinality o(v, n) where o.v is distinct from items(now -> f) -> (o.n - 1)::int)) x
$$;

-- What a test still lacks before a person may register it.
create function test_gaps(t jsonb) returns text language sql immutable set search_path = public, pg_temp as $$
  select string_agg(gap, '; ') from (
    select 'the thesis says nothing' as gap where says_nothing(t #> '{thesis,statement}')
    union all select 'the thesis does not say what would falsify it' where says_nothing(t #> '{thesis,falsified_if}')
    union all select 'it names no assumption' where items(t -> 'assumptions') = '[]'
    union all select 'the method does not say who, how they are recruited and what is asked or observed' where says_nothing(t #> '{method,who}') or says_nothing(t #> '{method,recruitment}') or says_nothing(t #> '{method,asked_or_observed}')
    union all select 'it names no measure' where items(t -> 'measures') = '[]'
    union all select format('measure %s has no threshold', coalesce(m ->> 'id', 'without an id')) from jsonb_array_elements(items(t -> 'measures')) m where coalesce(m #> '{threshold,value}', 'null') = 'null' or says_nothing(m #> '{threshold,operator}')
    union all select format('measure %s has no date it is judged by', coalesce(m ->> 'id', 'without an id')) from jsonb_array_elements(items(t -> 'measures')) m where says_nothing(m -> 'judged_by')
    union all select 'it says nothing about what does not count as evidence' where items(t -> 'exclusions') = '[]'
    union all select 'it does not say what the business does on a pass' where says_nothing(t #> '{on_pass,action}') or says_nothing(t #> '{on_pass,what}')
    union all select 'it does not say what the business does on a fail' where says_nothing(t #> '{on_fail,action}') or says_nothing(t #> '{on_fail,what}')) g
$$;
-- Why a write of a test is refused, or null. `was` is null for a new one.
create function test_refusal(rid text, was jsonb, now jsonb) returns text language plpgsql immutable set search_path = public, pg_temp as $$
  declare
    settled constant text[] := '{registered,judged,superseded}';
    stood text := coalesce(was ->> 'status', 'draft'); stands text := coalesce(now ->> 'status', 'draft'); gaps text; moved text;
    onward text[] := case stood when 'draft' then '{registered,withdrawn}' when 'registered' then '{judged,superseded,withdrawn}' when 'judged' then '{superseded}' else '{}' end;
  begin
    if was is not null and stands <> stood and not stands = any(onward) then return format('%s is %s, so it does not move to %s', rid, stood, stands); end if;
    if was is null or not stood = any(settled) then
      if stands = any(settled) then
        gaps := test_gaps(now);
        if gaps is not null then return format('%s is not ready to register: %s', rid, gaps); end if;
        if says_nothing(now -> 'registered_by') then return format('%s names no registered_by: only a person registers a test', rid); end if;
        if was is not null and says_nothing(now -> 'registered_at') then return format('%s cannot be registered without registered_at', rid); end if;
      end if;
      if (was is null or not stands = any(settled)) and (items(now -> 'results') <> '[]' or not says_nothing(now -> 'verdict')) then
        return format('%s is %s: a result or a verdict is written after the test is registered, not before', rid, case when was is null then 'new' else stands end);
      end if;
      return null;
    end if;
    moved := moved_fields(was, now, '{id,venture,experiment,thesis,tests,assumptions,method,measures,exclusions,on_pass,on_fail,registered_at,registered_by,supersedes,supersede_reason}', '{deviations,results}');
    if moved is not null then return format('%s was registered at %s by %s, so what stands in %s does not change: add the change to deviations, or register a new test that supersedes this one and says why', rid, was ->> 'registered_at', was ->> 'registered_by', moved); end if;
    if not says_nothing(was -> 'verdict') and was -> 'verdict' is distinct from now -> 'verdict' then return format('%s already has a verdict, and a verdict is written once', rid); end if;
    if says_nothing(was -> 'verdict') and not says_nothing(now -> 'verdict') and items(now -> 'results') = '[]' then return format('%s has a verdict and no result: write down what was observed first', rid); end if;
    if stands = 'superseded' and says_nothing(now -> 'superseded_by') then return format('%s is superseded by nothing: name the later test in superseded_by', rid); end if;
    return null;
  end
$$;

-- What a bet still lacks before a person may register it.
create function bet_gaps(b jsonb) returns text language sql immutable set search_path = public, pg_temp as $$
  select string_agg(gap, '; ') from (
    select format('the rule does not say %s', x.what) as gap from (values ('back', 'whom or what the business backs'), ('do_not_back', 'whom or what it does not back'), ('observable_test', 'by which observable test')) x(f, what)
      where b ->> 'kind' = 'selection-rule' and says_nothing(b #> array['rule', x.f])
    union all select format('the claim names no %s', x.what) from (values ('population', 'population'), ('measure', 'measure'), ('comparator', 'comparator'), ('resolves_by', 'date it is judged on'), ('source', 'source')) x(f, what)
      where b ->> 'kind' is distinct from 'selection-rule' and says_nothing(b #> array['claim', x.f])
    union all select 'the claim has no threshold, or nobody who chose it' where b ->> 'kind' is distinct from 'selection-rule' and (coalesce(b #> '{claim,threshold,value}', 'null') = 'null' or says_nothing(b #> '{claim,threshold,set_by}'))
    union all select 'a causal claim names the group the change is measured against' where b ->> 'kind' = 'causal' and says_nothing(b #> '{claim,compared_with}')
    union all select 'it does not say what would show it wrong' where b ->> 'kind' is distinct from 'selection-rule' and says_nothing(b -> 'falsified_by')
    union all select 'it says nothing' where says_nothing(b -> 'statement')
    union all select 'nobody has put odds on it' where items(b -> 'confidence') = '[]'
    union all select 'it has no owner' where says_nothing(b -> 'owner')) g
$$;
-- Why a write of a bet is refused, or null. `tested_by` names the registered tests that test it: they fix its claim too.
create function bet_refusal(rid text, was jsonb, now jsonb, person boolean, tested_by text) returns text language plpgsql immutable set search_path = public, pg_temp as $$
  declare
    settled constant text[] := '{registered,supported,weakened,refuted,superseded}'; claim constant text[] := '{kind,statement,claim,rule,falsified_by,premises,intends_to_cause}';
    stood text := coalesce(was ->> 'status', 'proposed'); stands text := coalesce(now ->> 'status', 'proposed'); gaps text; moved text;
    onward text[] := case stood when 'proposed' then '{registered,withdrawn}' when 'registered' then '{supported,weakened,refuted,superseded,withdrawn}' when 'supported' then '{registered,weakened,refuted,superseded}'
      when 'weakened' then '{registered,supported,refuted,superseded}' when 'refuted' then '{registered,supported,weakened,superseded}' when 'withdrawn' then '{proposed}' else '{}' end;
  begin
    if not stands = any(settled || '{proposed,withdrawn}') then return format('%s is not a status of a bet', stands); end if;
    if not person then
      moved := concat_ws(', ', case when stood <> stands then 'status' end, moved_fields(coalesce(was, '{}'), now, '{status_by,status_at,confidence,resolution,registered_at,registered_by,superseded_by}', '{}'));
      if moved <> '' then return format('only a person writes %s on a bet, and an agent writes this', moved); end if;
    end if;
    if stands in ('supported', 'weakened', 'refuted') and now ->> 'kind' = 'selection-rule' then return format('%s is a selection rule, so it is never %s: whom to back is a value, not a claim that evidence settles', rid, stands); end if;
    if stands in ('supported', 'weakened', 'refuted') and says_nothing(now -> 'resolution') then return format('%s cannot be %s with nothing observed: write down what happened first', rid, stands); end if;
    if stands = 'superseded' and says_nothing(now -> 'superseded_by') then return format('%s is superseded by nothing: name the bet that replaces it in superseded_by', rid); end if;
    if now ->> 'supersedes' = rid then return format('%s cannot supersede itself', rid); end if;
    if items(now -> 'premises') ? rid then return format('%s cannot be a premise of itself', rid); end if;
    if was is not null and stands <> stood and not stands = any(onward) then return format('%s is %s, so it does not become %s', rid, stood, stands); end if;
    if was is null or not stood = any(settled) and tested_by is null then
      if stands = any(settled) then
        gaps := bet_gaps(now);
        if gaps is not null then return format('%s is not ready to register: %s', rid, gaps); end if;
        if says_nothing(now -> 'registered_by') then return format('%s names no registered_by: only a person registers a bet', rid); end if;
        if was is not null and says_nothing(now -> 'registered_at') then return format('%s cannot be registered without registered_at', rid); end if;
      elsif was is null and not says_nothing(now -> 'resolution') then return format('%s is new and already says how it came out: a bet is registered before it is resolved', rid);
      end if;
      return null;
    end if;
    moved := moved_fields(was, now, case when stood = any(settled) then claim || '{id,venture,supersedes,supersede_reason,registered_at,registered_by}' else claim end, '{confidence,evidence,rivals}');
    if moved is not null then return format('%s, so what stands in %s does not change: write a new bet that supersedes this one and says why',
      case when stood = any(settled) then format('%s was registered at %s by %s', rid, was ->> 'registered_at', was ->> 'registered_by') else format('%s is tested by %s, which a person registered', rid, tested_by) end, moved); end if;
    if not says_nothing(was -> 'resolution') and was -> 'resolution' is distinct from now -> 'resolution' then return format('%s is resolved, and an outcome is written once', rid); end if;
    return null;
  end
$$;

-- Why a write breaks what somebody registered, or null. A record that was taken back is still judged by what it said, so
-- nobody takes a registered test back to write it anew. Tests and bets of one business are written one at a time, so a
-- test cannot be registered in the moment its bet's claim changes.
create function not_as_registered(kind text, rid text, was jsonb, now jsonb, person boolean) returns text language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if kind not in ('pre-registration', 'bet') then return null; end if;
    -- One that looks at the tables as they were when it began would miss a test registered since.
    if current_setting('transaction_isolation') not in ('read committed', 'read uncommitted') then return 'a test or a bet is written in a transaction that sees what others have saved: read committed'; end if;
    perform pg_advisory_xact_lock(hashtextextended('registered/' || here(), 0));
    if kind = 'pre-registration' then return test_refusal(rid, was, now); end if;
    return bet_refusal(rid, was, now, person, (select string_agg(t.id, ', ' order by t.id)
      from (select distinct on (v.id) v.* from version v where v.business = here() and v.type = 'pre-registration' order by v.id, v.n desc) t
      where not is_back((select x from version x where x.business = t.business and x.type = t.type and x.id = t.id and x.n = t.n)) and t.value::jsonb ->> 'status' in ('registered', 'judged', 'superseded') and items(t.value::jsonb -> 'tests') ? rid));
  end
$$;
