-- What a passkey answered about a device's key, from the touch until the device collects it with its session: the passkey's
-- public half and its answer. Better Auth deletes the row as it hands out the session. The answer opens nothing without the
-- device's own private key, which is never here.
alter table "deviceCode" add column "passkey" text;
alter table "deviceCode" add column "assertion" text;

-- What a passkey answered when its person let one assistant read, until when. It ends with the session it belongs to. The
-- statement names the assistant and the key its tokens are signed with, and each box checks the answer itself.
create table "letIn" (
  "session" text not null references "session" ("id") on delete cascade,
  "client" text not null references "oauthClient" ("clientId") on delete cascade,
  "statement" text not null, "assertion" text not null,
  primary key ("session", "client")
);
