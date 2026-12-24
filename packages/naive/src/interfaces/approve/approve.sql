-- Only a person's passkey approves. Runs once, as the owner, after store/postgres/tables.sql.
-- naive_app is what every AI connection signs in as, and from here on it can approve nothing, whoever it says it is.
-- naive_approver is what the approval page signs in as. It can approve, and only with a passkey's answer kept beside the approval.

-- Better Auth's tables (1.7.31). A sign-in account is a person, and has the person's id.
create schema sign_in;
create table sign_in."user" ("id" text primary key references public.person, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create table sign_in."session" ("id" text primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" text not null references sign_in."user" on delete cascade);
create index on sign_in."session" ("userId");
create table sign_in."account" ("id" text primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references sign_in."user" on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null);
create table sign_in."verification" ("id" text primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create index on sign_in."verification" ("identifier");
create table sign_in."passkey" ("id" text primary key, "name" text, "publicKey" text not null, "userId" text not null references sign_in."user" on delete cascade, "credentialID" text not null unique, "counter" integer not null, "deviceType" text not null, "backedUp" boolean not null, "transports" text, "createdAt" timestamptz, "aaguid" text);
create index on sign_in."passkey" ("userId");

-- One question put to one person's passkey about one draft, and what the passkey answered. `statement` holds the exact words it
-- signed, so anybody with its public key can check the approval again later.
create table approval (
  question uuid primary key, business text not null references business, draft uuid not null references draft, person text not null references person,
  answer text not null check (answer in ('yes', 'no')), statement jsonb not null, until timestamptz not null,
  passkey text, public_key text, assertion jsonb, signed_at timestamptz,
  check (num_nonnulls(passkey, public_key, assertion, signed_at) in (0, 4))
);
create index on approval (draft);

-- The businesses I work in now, for a page that is opened before anyone says which business it is about.
create function my_businesses() returns setof text language sql stable security definer set search_path = public as $$
  select distinct business from member where person = me() and (until is null or until > clock_timestamp())
$$;

alter table approval enable row level security;
create policy see on approval for select using (business = here() and person = me());
create policy ask on approval for insert with check (business = here() and person = me() and through() is null and signed_at is null and exists (select 1 from draft d where d.draft = approval.draft and d.verdict is null));
create policy sign on approval for update using (business = here() and person = me() and signed_at is null and until > clock_timestamp()) with check (person = me() and signed_at is not null);
create policy forget on approval for delete using (person = me() and signed_at is null and until < clock_timestamp());

revoke update (verdict, decided_by, decided_at, why) on draft from naive_app;
create policy no_approval_here on version as restrictive for insert to naive_app with check (not approved);

grant select on business, person, member, role_right, gated, version, rests_on, draft to naive_approver;
grant insert on version, rests_on to naive_approver;
grant update (verdict, decided_by, decided_at, why) on draft to naive_approver;
grant select, insert, delete, update (passkey, public_key, assertion, signed_at) on approval to naive_approver;
create policy with_a_passkey on draft as restrictive for update to naive_approver using (true)
  with check (exists (select 1 from approval a where a.draft = draft.draft and a.person = me() and a.answer = verdict and a.signed_at is not null));
create policy from_a_draft on version as restrictive for insert to naive_approver with check (approved and draft is not null);

-- It signs people in, and it can neither add a passkey nor change whose one is.
grant usage on schema sign_in to naive_approver;
grant select on sign_in."user", sign_in."passkey", sign_in."account" to naive_approver;
grant update ("counter") on sign_in."passkey" to naive_approver;
grant select, insert, update, delete on sign_in."session", sign_in."verification" to naive_approver;
