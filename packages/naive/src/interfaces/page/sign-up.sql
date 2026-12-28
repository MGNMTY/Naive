-- Signing up on Naive's page. Runs once, as the owner, after page.sql and store/postgres/begin.sql.
-- Somebody who is coming has proved an address and given a name. Nothing of a business is written until their passkey is made.
create table sign_in.coming (
  id uuid primary key default gen_random_uuid(), address text not null, person text not null, until timestamptz not null,
  code_sha256 text, wrong int not null default 0, -- no code when the address has an account: its letter says so, and the page does not
  secret_sha256 text unique, name text, business text, zone text, region text check (region in ('eu', 'us'))
);
-- Each code that was mailed, for as long as it counts.
create table sign_in.mailed (address text not null, at timestamptz not null default clock_timestamp());
create index on sign_in.mailed (at);

-- A business that began here, so that its first process is started once, also when the page stopped before it could.
-- `region` is where its founder wants its records kept. A database cannot be moved, so this is asked before one is made.
create table sign_in.begun (business text primary key references public.business, region text not null check (region in ('eu', 'us')), started timestamptz);

create function sign_in.hashed(words text) returns text language sql immutable as $f$ select encode(sha256(convert_to(words, 'UTF8')), 'hex') $f$;
create function sign_in.has_passkey(whose text) returns boolean language sql stable security definer set search_path = public, pg_temp as $f$
  select exists (select 1 from sign_in."user" u join sign_in."passkey" k on k."userId" = u."id" where u."email" = whose)
$f$;

-- A code for an address, in place of the one asked for before. Ten minutes, five an hour and twenty a day for one address, and 900 a day in all.
create function sign_in.code_for(whose text, instead uuid) returns table (id uuid, code text) language plpgsql security definer set search_path = public, pg_temp as $f$
  declare made uuid := gen_random_uuid(); digits text; who_ text;
  begin
    perform pg_advisory_xact_lock(hashtextextended('sign up ' || whose, 0));
    delete from sign_in.mailed m where m.at < clock_timestamp() - interval '1 day';
    delete from sign_in.coming c where c.until < clock_timestamp() or (c.id = instead and c.address = whose);
    if (select count(*) from sign_in.mailed m where m.address = whose and m.at > clock_timestamp() - interval '1 hour') >= 5 then perform refuse('too-many', 'Naive mailed five codes to this address just now. Ask for a new one in an hour.'); end if;
    if (select count(*) from sign_in.mailed m where m.address = whose) >= 20 or (select count(*) from sign_in.mailed) >= 900 then perform refuse('too-many', 'Naive cannot mail another code today. Try again tomorrow.'); end if;
    insert into sign_in.mailed (address) values (whose);
    if not sign_in.has_passkey(whose) then digits := lpad((('x' || substr(sign_in.hashed(gen_random_uuid()::text || gen_random_uuid()::text), 1, 15))::bit(60)::bigint % 1000000)::text, 6, '0'); end if;
    -- Somebody whose sign-up stopped after their business began is that person still.
    select u."id" into who_ from sign_in."user" u where u."email" = whose;
    insert into sign_in.coming (id, address, person, until, code_sha256) values (made, whose, coalesce(who_, 'person-' || substr(sign_in.hashed(gen_random_uuid()::text), 1, 16)), clock_timestamp() + interval '10 minutes', sign_in.hashed(made::text || digits));
    return query select made, digits;
  end
$f$;
-- Whether this is the code. Three wrong ones end it. What proves it from then on is a secret, for half an hour. `known` has a name and a business already.
create function sign_in.prove(which uuid, typed text) returns table (is_ text, secret text, known boolean) language plpgsql security definer set search_path = public, pg_temp as $f$
  declare c sign_in.coming; made text := sign_in.hashed(gen_random_uuid()::text || gen_random_uuid()::text);
  begin
    select * into c from sign_in.coming x where x.id = which and x.until > clock_timestamp() and x.secret_sha256 is null and x.wrong < 3 for update;
    if not found then return query select 'ended', null::text, false; return; end if;
    if c.code_sha256 is distinct from sign_in.hashed(which::text || typed) then
      update sign_in.coming x set wrong = x.wrong + 1 where x.id = which;
      return query select case when c.wrong >= 2 then 'ended' else 'wrong' end, null::text, false; return;
    end if;
    update sign_in.coming x set secret_sha256 = sign_in.hashed(made), code_sha256 = null, until = clock_timestamp() + interval '30 minutes', name = (select u."name" from sign_in."user" u where u."id" = c.person) where x.id = which returning * into c;
    return query select 'proved', made, c.name is not null;
  end
$f$;
create function sign_in.about(its_secret text, called text, their_business text, their_zone text, their_region text) returns void language plpgsql security definer set search_path = public, pg_temp as $f$
  begin
    update sign_in.coming c set name = called, business = their_business, zone = their_zone, region = their_region where c.secret_sha256 = sign_in.hashed(its_secret) and c.until > clock_timestamp() and not exists (select 1 from sign_in."user" u where u."id" = c.person);
    if not found then perform refuse('link-ended', 'Your half hour to sign up is over. Start again with a new code.'); end if;
  end
$f$;
-- Whose passkey is about to be made, once they gave a name.
create function sign_in.comer(its_secret text) returns table (id text, name text) language sql stable security definer set search_path = public, pg_temp as $f$
  select c.person, c.name from sign_in.coming c where c.secret_sha256 = sign_in.hashed(its_secret) and c.until > clock_timestamp() and c.name is not null
$f$;
-- Takes somebody in: they are no longer coming. `known` is a person whose business began already, and who only lacks the passkey.
create function sign_in.take(its_secret text) returns table (person text, name text, address text, business text, zone text, region text, known boolean) language plpgsql security definer set search_path = public, pg_temp as $f$
  declare c sign_in.coming;
  begin
    delete from sign_in.coming x where x.secret_sha256 = sign_in.hashed(its_secret) and x.until > clock_timestamp() and x.name is not null returning * into c;
    if not found then perform refuse('link-ended', 'Your half hour to sign up is over. Start again with a new code.'); end if;
    perform pg_advisory_xact_lock(hashtextextended('sign up ' || c.address, 0));
    if sign_in.has_passkey(c.address) or exists (select 1 from sign_in."user" u where u."email" = c.address and u."id" <> c.person) then perform refuse('has-account', 'This address signed up in another window. Sign in there, or here with the same passkey.'); end if;
    return query select c.person, c.name, c.address, c.business, c.zone, c.region, exists (select 1 from sign_in."user" u where u."id" = c.person);
  end
$f$;
create function sign_in.join_page(who_ text, called text, whose text, their_business text, their_region text) returns void language sql security definer set search_path = public, pg_temp as $f$
  insert into sign_in."user" ("id", "name", "email", "emailVerified") values (who_, called, whose, true);
  insert into sign_in.begun (business, region) values (their_business, their_region)
$f$;
-- The businesses of the person a browser is signed in as that began here and have asked nothing yet. Whoever asks first is told to start one (`due`).
-- One that asked nothing for two minutes is due again, as after a server that stopped.
create function sign_in.unasked(session_token text) returns table (business text, due boolean) language plpgsql security definer set search_path = public, pg_temp as $f$
  declare b text;
  begin
    for b in select g.business from sign_in.begun g join member m on m.business = g.business join sign_in."session" s on s."userId" = m.person
      where s."token" = session_token and s."expiresAt" > clock_timestamp() and (m.until is null or m.until > clock_timestamp()) and not exists (select 1 from version v where v.business = g.business and v.type = 'request')
    loop
      update sign_in.begun g set started = clock_timestamp() where g.business = b and (g.started is null or g.started < clock_timestamp() - interval '2 minutes');
      business := b; due := found; return next;
    end loop;
  end
$f$;

revoke execute on all functions in schema sign_in from public;
grant usage on schema sign_in to naive_begin;
grant execute on function sign_in.code_for(text, uuid), sign_in.prove(uuid, text), sign_in.about(text, text, text, text, text), sign_in.comer(text), sign_in.unasked(text) to naive_page;
grant execute on function sign_in.take(text), sign_in.join_page(text, text, text, text, text) to naive_begin;
