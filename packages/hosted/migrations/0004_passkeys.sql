-- A person's passkeys after the first (B12, 5.5).

-- What a waiting request is about: a device that signs in, or a passkey that is added or removed. `about` is that passkey's row,
-- `statement` what an earlier passkey is asked to say of it, and `touched` the row of the passkey that answered.
alter table "deviceCode" add column "does" text;
alter table "deviceCode" add column "about" text;
alter table "deviceCode" add column "statement" text;
alter table "deviceCode" add column "touched" text;

-- Every change of an account's passkeys since the first, in order, each with the answer of a passkey the account had. A box that
-- hears of it later checks the answer itself.
create table "passkeyChange" (
  "account" text not null references "user" ("id") on delete cascade, "n" integer not null,
  "by" text not null, "statement" text not null, "assertion" text not null,
  primary key ("account", "n")
);

-- Which passkey let a session in, so that a session ends with its passkey.
create table "letInBy" ("session" text not null primary key references "session" ("id") on delete cascade, "passkey" text not null);
create index "letInBy_passkey_idx" on "letInBy" ("passkey");
