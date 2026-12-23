-- The platform's own part of the accounts database. Better Auth's tables are in 0001.

-- One first passkey per account. The page checks before it adds one, and this holds when two pages add at once.
create unique index "passkey_first_idx" on "passkey" ("userId") where "name" = 'first';

-- One account per passkey. Better Auth looks a passkey up by this id and would take the first row it finds.
create unique index "passkey_credentialID_unique" on "passkey" ("credentialID");

-- How many codes were asked for: the hashed address or "everyone", the window's end in milliseconds, and the count.
create table "codeCount" ("who" text not null, "until" integer not null, "count" integer not null, primary key ("who", "until"));
