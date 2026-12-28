-- Signing in to Naive's own page, and the answers given there. Runs once, as the owner, after store/postgres/tables.sql.
-- naive_page is what the page's server signs in as, beside naive_app. It reads no record: for that it asks `keys` for a key of
-- the person whose browser is signed in, and from there the tables decide what that person sees and changes, as everywhere.
create schema sign_in;

-- Better Auth's tables (1.7.31). An account is a person, and has the person's id.
create table sign_in."user" ("id" text primary key references public.person, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create table sign_in."session" ("id" text primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" text not null references sign_in."user" on delete cascade);
create index on sign_in."session" ("userId");
create table sign_in."account" ("id" text primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references sign_in."user" on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null);
create table sign_in."verification" ("id" text primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create index on sign_in."verification" ("identifier");
create table sign_in."passkey" ("id" text primary key, "name" text, "publicKey" text not null, "userId" text not null references sign_in."user" on delete cascade, "credentialID" text not null unique, "counter" integer not null, "deviceType" text not null, "backedUp" boolean not null, "transports" text, "createdAt" timestamptz, "aaguid" text);
-- One passkey a person. A second one has to be said yes to by the first, and that is not built here, so nobody can add one at all.
create unique index one_passkey on sign_in."passkey" ("userId");

-- A link that adds a person's first passkey, once. Only the hash of its secret is kept.
create table sign_in.first_link (token_sha256 text primary key, person text not null references sign_in."user", until timestamptz not null);

-- One answer a person gave on the page: the sign-in it came from, the question as they saw it with what they said, and what became
-- of it. The sign-in is named and not referred to, because signing out deletes it and the answer stays.
create table sign_in.answer (
  id uuid primary key, business text not null references public.business, person text not null references public.person, session text not null, code text not null,
  statement jsonb not null, at timestamptz not null default clock_timestamp(), came jsonb
);

-- The secret of a link that adds my first passkey. Asked for with my own key: an assistant that speaks for me gets none.
create function sign_in.first_passkey() returns text language plpgsql security definer set search_path = public, pg_temp as $f$
  declare secret text := encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')), 'hex');
  begin
    if through() is not null then perform refuse('person-only', format('only a person adds a passkey, and this connection is %s''s', through())); end if;
    perform hold_still();
    if exists (select 1 from sign_in."passkey" where "userId" = me()) then perform refuse('has-passkey', 'you have a passkey already, and another one cannot be added yet'); end if;
    insert into sign_in."user" ("id", "name", "email", "emailVerified") select id, name, id || '@person.invalid', false from person where id = me() on conflict do nothing;
    delete from sign_in.first_link where person = me();
    insert into sign_in.first_link values (encode(sha256(convert_to(secret, 'UTF8')), 'hex'), me(), clock_timestamp() + interval '15 minutes');
    return secret;
  end
$f$;

-- Whether a sign-in still counts: until its end, and until an hour went by without use. `used` starts the hour again.
create function sign_in.live(ends timestamptz, used_at timestamptz) returns boolean language sql stable as $f$ select ends > clock_timestamp() and used_at > clock_timestamp() - interval '1 hour' $f$;
create function sign_in.used(session_token text) returns boolean language sql security definer set search_path = pg_temp as $f$
  update sign_in."session" s set "updatedAt" = clock_timestamp() where s."token" = session_token and sign_in.live(s."expiresAt", s."updatedAt") returning true
$f$;

-- The keys `keys` made, so it can clear away those that ended long ago and no other.
create table sign_in.made_key (token_sha256 text primary key references public.access on delete cascade);
-- A key to each business of the person a browser is signed in as, good for this long. The page's server holds it and the browser never does.
create function sign_in.keys(session_token text, stays interval) returns table (business text, called text, person text, key text, writes text[], approves text[]) language plpgsql security definer set search_path = public, pg_temp as $f$
  declare p text; b record; made text;
  begin
    delete from access a using sign_in.made_key m where m.token_sha256 = a.token_sha256 and a.until < clock_timestamp() - interval '1 day';
    select s."userId" into p from sign_in."session" s where s."token" = session_token and sign_in.live(s."expiresAt", s."updatedAt");
    for b in select distinct x.id, x.name from member m join business x on x.id = m.business where m.person = p and (m.until is null or m.until > clock_timestamp()) order by x.id loop
      made := encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')), 'hex');
      insert into access (token_sha256, business, person, via, until) values (encode(sha256(convert_to(made, 'UTF8')), 'hex'), b.id, p, null, clock_timestamp() + stays);
      insert into sign_in.made_key values (encode(sha256(convert_to(made, 'UTF8')), 'hex'));
      return query select b.id, b.name, p, made,
        array(select distinct r.type from member m join role_right r on r.business = m.business and r.role = m.role where m.business = b.id and m.person = p and (m.until is null or m.until > clock_timestamp()) and r.can = 'write'),
        array(select distinct r.type from member m join role_right r on r.business = m.business and r.role = m.role where m.business = b.id and m.person = p and (m.until is null or m.until > clock_timestamp()) and r.can = 'approve');
    end loop;
  end
$f$;

revoke execute on all functions in schema sign_in from public;
grant usage on schema sign_in to naive_page, naive_app;
grant execute on function sign_in.first_passkey() to naive_app;
grant execute on function sign_in.keys(text, interval), sign_in.live(timestamptz, timestamptz), sign_in.used(text) to naive_page;
grant select on sign_in."user", sign_in."account" to naive_page;
grant select, insert, update ("counter") on sign_in."passkey" to naive_page;
grant select, delete on sign_in.first_link to naive_page;
grant select, insert, update, delete on sign_in."session", sign_in."verification" to naive_page;
-- An answer is kept only from a live sign-in of that person. It is written once, and so is what became of it.
alter table sign_in.answer enable row level security;
create policy see on sign_in.answer for select to naive_page using (true);
create policy ask on sign_in.answer for insert to naive_page with check (came is null and exists (select 1 from sign_in."session" s where s."id" = answer.session and s."userId" = answer.person and sign_in.live(s."expiresAt", s."updatedAt")));
create policy go_on on sign_in.answer for update to naive_page using (came is null) with check (came is not null);
grant select, insert (id, business, person, session, code, statement), update (came) on sign_in.answer to naive_page;
