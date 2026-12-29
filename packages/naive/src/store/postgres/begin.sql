-- Beginning a business. Runs once, as the owner, after tables.sql. Of its own, naive_begin may do this
-- one thing. It may also take the role naive_app, because the business's own record is written as naive_app, signed in as the
-- founder, in the same transaction (./begin.ts). So whoever holds its password can do what naive_app can: without somebody's
-- key, that opens no business.
create function begin_business(b text, called text, founder text, their_name text, their_key text, ai_key text, stays interval) returns void language plpgsql security definer set search_path = public, pg_temp as $f$
  begin
    insert into business (id, name) values (b, called) on conflict do nothing;
    if not found then perform refuse('already-begun', format('there is a business %s already', b)); end if;
    insert into role_right (business, role, type, can) select b, 'founder', '*', can from unnest(array['read', 'write', 'approve']) can;
    -- What a business says of itself is changed by nobody but a person with the right.
    insert into gated (business, type) values (b, 'venture');
    insert into person (id, name) values (founder, their_name) on conflict do nothing;
    insert into member (business, person, role) values (b, founder, 'founder');
    insert into access (token_sha256, business, person, via, until) select encode(sha256(convert_to(k, 'UTF8')), 'hex'), b, founder, v, clock_timestamp() + stays from (values (their_key, null), (ai_key, 'their AI')) x (k, v) where k is not null;
  end
$f$;
revoke execute on function begin_business(text, text, text, text, text, text, interval) from public;
grant execute on function begin_business(text, text, text, text, text, text, interval) to naive_begin;
grant naive_app to naive_begin with inherit false;
