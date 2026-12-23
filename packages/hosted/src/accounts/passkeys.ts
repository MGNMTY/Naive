// The passkeys of an account after its first (B12, 5.5). A mailed code adds the first one and never another. Each later change is
// said by a passkey the account has: that another one counts from now on, or that one no longer does. What it answered is kept in
// order and given to the person's command line, which takes it to every box they are in, and each box checks it itself.
//
//   a page is asked for -> the new passkey is made, and waits -> a passkey that counts says yes to it
//       -> whoever sits at the command line says it is theirs -> it counts, and the change is kept
//   a page is asked for -> a passkey that counts says that another one goes -> it is gone, with every sign-in it let in
//
// A passkey that waits lets nobody in. One that was never said yes to at the command line is taken away by the sweep.
import { Context, Effect, Layer, Schema } from "effect";
import { keyIdOf } from "../../../naive/src/core/signing.ts";
import type { PasskeyChange } from "../../../naive/src/interfaces/hosted/acts.ts";
import { Assertion, PasskeyStatement, passkeyStatement } from "../../../naive/src/interfaces/hosted/approval.ts";
import { type Held, markOf, SignUpRefused, Unavailable } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { spkiOf } from "./passkey-key.ts";
import { Rows } from "./rows.ts";
import { FIRST_PASSKEY, FURTHER_PASSKEY, WAITING_PASSKEY } from "./settings.ts";

/** How many passkeys one account may have. */
export const MOST_PASSKEYS = 5;

const Row = Schema.Struct({ id: Schema.String, name: Schema.String, publicKey: Schema.String, credentialID: Schema.String, createdAt: Schema.Union([Schema.String, Schema.Number]), deviceType: Schema.String, transports: Schema.NullOr(Schema.String) });
type Row = typeof Row.Type;
const ChangeRow = Schema.Struct({ by: Schema.String, statement: Schema.fromJsonString(PasskeyStatement), assertion: Schema.fromJsonString(Assertion) });

/** A passkey of an account: its row, its public half as a box holds it, and how its person tells it from another. */
export type Passkey = { readonly row: string; readonly credential: string; readonly key: string; readonly shown: Held; readonly waits: boolean };

export type PasskeysShape = {
  /** The passkeys of an account that count, oldest first. `row` is the one that let the caller in. */
  readonly held: (account: string, row?: string) => Effect.Effect<readonly Passkey[], Unavailable>;
  /** One passkey, waiting or not, by its row or by the browser's id of it. */
  readonly one: (by: "id" | "credentialID", id: string) => Effect.Effect<(Passkey & { readonly account: string }) | null, Unavailable>;
  /** Every change since the first passkey, in order. */
  readonly changes: (account: string) => Effect.Effect<readonly PasskeyChange[], Unavailable>;
  /** The passkey that let a session in, by its row, or null for a session from before that was kept. */
  readonly letIn: (token: string) => Effect.Effect<string | null, Unavailable>;
  /** Keeps which passkey let a session in, by the session's token or its id. */
  readonly keepsLetIn: (session: { readonly token: string } | { readonly id: string }, row: string) => Effect.Effect<void, Unavailable>;
  /** The passkey that waits counts, and the request it was added in is approved, both or neither. */
  readonly counts: (request: string) => Effect.Effect<void, SignUpRefused | Unavailable>;
  /** The passkey that waits is gone, and its request is refused. */
  readonly drops: (request: string) => Effect.Effect<void, Unavailable>;
  /** A passkey is removed by what another answered, with every session it let in. The last one never is. */
  readonly removes: (request: string) => Effect.Effect<void, SignUpRefused | Unavailable>;
  /** The statement about a passkey, for the one that is asked. */
  readonly statement: (does: PasskeyStatement["does"], key: string, now: number) => string;
};
export class Passkeys extends Context.Service<Passkeys, PasskeysShape>()("hosted/Passkeys") {}

const down = new Unavailable({ message: "Naive could not answer just now. Nothing was changed. Try again in a minute." });
const changed = new SignUpRefused({ why: "passkey", message: "Your passkeys changed in between, so nothing was done here. Look at them with naive passkey list, and start again." });

/** A request that still waits, by the letters of its code, with what a passkey answered in it. */
const ANSWERED = `select "about" from "deviceCode" where "userCode" = ? and "status" = 'pending' and "assertion" is not null`;

export const PasskeysLive: Layer.Layer<Passkeys, never, Rows> = Layer.effect(Passkeys, Effect.gen(function* () {
  const rows = yield* Rows, orDown = Effect.mapError(() => down);
  const read = (row: unknown, here?: string): Passkey => {
    const { id, name, publicKey, credentialID, createdAt, deviceType } = Schema.decodeUnknownSync(Row)(row), key = spkiOf(publicKey) ?? "";
    return { row: id, credential: credentialID, key, waits: name === WAITING_PASSKEY, shown: { mark: markOf(keyIdOf(key)), added_at: new Date(createdAt).toISOString(), synced: deviceType === "multiDevice", here: id === here } };
  };
  const held = Effect.fnUntraced(function* (account: string, here?: string) {
    return (yield* rows.all(`select * from "passkey" where "userId" = ? and "name" != '${WAITING_PASSKEY}' order by "createdAt", rowid`, account).pipe(orDown)).map((r) => read(r, here));
  });
  const statusOf = (request: string) => rows.first(`select "status" from "deviceCode" where "userCode" = ?`, request).pipe(Effect.map((r) => (r as { status: string } | null)?.status), orDown);

  return Passkeys.of({
    held,
    one: (by, id) => rows.first(`select * from "passkey" where "${by}" = ?`, id).pipe(Effect.map((r) => (r === null ? null : { ...read(r), account: String((r as { userId: unknown }).userId) })), orDown),
    changes: (account) => rows.all(`select "by", "statement", "assertion" from "passkeyChange" where "account" = ? order by "n"`, account).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(ChangeRow))), orDown),
    letIn: (token) => rows.first(`select "passkey" from "letInBy" where "session" = (select "id" from "session" where "token" = ?)`, token).pipe(Effect.map((r) => (r as { passkey: string } | null)?.passkey ?? null), orDown),
    keepsLetIn: (session, row) => rows.first(`insert or replace into "letInBy" ("session", "passkey") select "id", ? from "session" where "${"token" in session ? "token" : "id"}" = ?`, row, "token" in session ? session.token : session.id).pipe(Effect.asVoid, orDown),

    counts: Effect.fnUntraced(function* (request: string) {
      const whose = `(select "userId" from "deviceCode" where "userCode" = ?1)`, waiting = `"id" = (${ANSWERED.replace("?", "?1")}) and "name" = '${WAITING_PASSKEY}'`;
      yield* rows.together([
        // The account's first, while it has none that counts.
        [`update "passkey" set "name" = '${FIRST_PASSKEY}' where ${waiting} and (select "does" from "deviceCode" where "userCode" = ?1) = 'signs-in'
          and not exists (select 1 from "passkey" p where p."userId" = ${whose} and p."name" != '${WAITING_PASSKEY}')`, request],
        // A further one, while the passkey that said yes to it still counts.
        [`insert into "passkeyChange" ("account", "n", "by", "statement", "assertion")
          select d."userId", (select count(*) from "passkeyChange" c where c."account" = d."userId"), d."passkey", d."statement", d."assertion" from "deviceCode" d
          where d."userCode" = ?1 and d."status" = 'pending' and d."does" = 'adds' and d."assertion" is not null and exists (select 1 from "passkey" p where ${waiting.replace('"id"', 'p."id"').replace('"name"', 'p."name"')})
          and exists (select 1 from "passkey" p where p."id" = d."touched" and p."userId" = d."userId" and p."name" != '${WAITING_PASSKEY}')`, request],
        [`update "passkey" set "name" = '${FURTHER_PASSKEY}' where ${waiting} and exists (select 1 from "passkeyChange" c join "deviceCode" d on d."userCode" = ?1 and c."account" = d."userId" and c."statement" = d."statement")`, request],
        [`update "deviceCode" set "status" = 'approved' where "userCode" = ?1 and "status" = 'pending' and exists (select 1 from "passkey" p where p."id" = "deviceCode"."about" and p."name" != '${WAITING_PASSKEY}')`, request],
      ]).pipe(orDown);
      if ((yield* statusOf(request)) !== "approved") return yield* changed;
    }),
    drops: (request) => rows.together([
      [`delete from "passkey" where "name" = '${WAITING_PASSKEY}' and "id" = (select "about" from "deviceCode" where "userCode" = ?)`, request],
      [`update "deviceCode" set "status" = 'denied' where "userCode" = ? and "status" = 'pending'`, request],
    ]).pipe(orDown),
    removes: Effect.fnUntraced(function* (request: string) {
      const goes = `(select "about" from "deviceCode" where "userCode" = ?1 and "status" = 'approved' and "does" = 'removes')`;
      yield* rows.together([
        [`insert into "passkeyChange" ("account", "n", "by", "statement", "assertion")
          select d."userId", (select count(*) from "passkeyChange" c where c."account" = d."userId"), d."passkey", d."statement", d."assertion" from "deviceCode" d
          where d."userCode" = ?1 and d."status" = 'pending' and d."does" = 'removes' and d."assertion" is not null
          and exists (select 1 from "passkey" p where p."id" = d."about" and p."userId" = d."userId" and p."name" != '${WAITING_PASSKEY}')
          and exists (select 1 from "passkey" p where p."id" = d."touched" and p."userId" = d."userId" and p."name" != '${WAITING_PASSKEY}')
          and (select count(*) from "passkey" p where p."userId" = d."userId" and p."name" != '${WAITING_PASSKEY}') > 1`, request],
        [`update "deviceCode" set "status" = 'approved' where "userCode" = ?1 and "status" = 'pending' and exists (select 1 from "passkeyChange" c where c."account" = "deviceCode"."userId" and c."statement" = "deviceCode"."statement")`, request],
        [`delete from "session" where "id" in (select "session" from "letInBy" where "passkey" = ${goes})`, request],
        [`delete from "passkey" where "id" = ${goes}`, request],
        [`update "deviceCode" set "status" = 'denied' where "userCode" = ?1 and "status" = 'pending'`, request],
      ]).pipe(orDown);
      if ((yield* statusOf(request)) !== "approved") return yield* changed;
    }),
    statement: (does, key, now) => JSON.stringify(passkeyStatement(does, key, now)),
  });
}));
