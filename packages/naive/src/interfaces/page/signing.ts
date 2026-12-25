// A touch of a passkey on one exact statement: what the page asks a person to sign, and the check of what came back. A signed
// statement is kept word for word with its signature, and is good once (./page.sql, `answer`).
import { randomUUID } from "node:crypto";
import { type AuthenticationResponseJSON, verifyAuthenticationResponse } from "@simplewebauthn/server";
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { Refused } from "../../core/effect/errors.ts";
import { nowMs } from "../../platform/clock.ts";
import { challengeOf, type Site, type Touched, type ToTouch, TOUCH_MINUTES } from "./statement.ts";

/** Whose browser it is, and the token of its sign-in. */
export type Who = { readonly person: string; readonly token: string };
/** A key of the signed-in person to one of their businesses. */
export type Key = { readonly business: string; readonly called: string; readonly person: string; readonly key: string; readonly writes: readonly string[]; readonly approves: readonly string[] };
/** What a person is about to say, and where: `code` names the question or the thing it is about. */
export type About = { readonly business: string; readonly code: string };

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const NOT_SIGNED = refuse("not-signed", "Your passkey did not sign this, so nothing was done.");

export const signing = Effect.fnUntraced(function* (site: Site) {
  const sql = yield* SqlClient.SqlClient;
  const keys = (who: Who, stays: string) => sql<Key>`select * from sign_in.keys(${who.token}, ${stays}::interval)`;

  /** Keeps a statement, and gives what the person's passkey must sign for it. */
  const ask = Effect.fnUntraced(function* (who: Who, { business, code }: About, says: object) {
    const id = randomUUID(), statement = JSON.stringify({ v: 1, id, business, code, person: who.person, ...says, at: new Date(nowMs()).toISOString() });
    yield* sql`insert into sign_in.answer (id, business, person, code, statement, until) values (${id}::uuid, ${business}, ${who.person}, ${code}, ${statement}, clock_timestamp() + make_interval(mins => ${TOUCH_MINUTES}))`;
    const passkeys = yield* sql<{ id: string }>`select "credentialID" as id from sign_in.passkey where "userId" = ${who.person}`;
    return { id, publicKey: { challenge: challengeOf(statement), rpId: site.domain, timeout: TOUCH_MINUTES * 60_000, userVerification: "required", allowCredentials: passkeys.map((k) => ({ type: "public-key" as const, id: k.id })) } } satisfies ToTouch;
  });

  /** The statement that was signed, once. Of two copies of one touch, the second finds nothing to sign. */
  const signed = Effect.fnUntraced(function* (who: Who, code: string, { id, credential }: Touched) {
    const [row] = yield* sql<{ statement: string }>`select statement from sign_in.answer where id = ${id}::uuid and person = ${who.person} and code = ${code} and signed_at is null and until > clock_timestamp()`;
    if (!row) return yield* refuse("ended", "That took too long, or was done already, so nothing was done now. Look at it again.");
    const [key] = yield* sql<{ id: string; publicKey: string; counter: number }>`select id, "publicKey", counter from sign_in.passkey where "credentialID" = ${credential.id} and "userId" = ${who.person}`;
    if (!key) return yield* NOT_SIGNED;
    const checked = yield* Effect.tryPromise({
      try: () => verifyAuthenticationResponse({
        response: credential satisfies AuthenticationResponseJSON, expectedChallenge: challengeOf(row.statement), expectedOrigin: site.origin, expectedRPID: site.domain, requireUserVerification: true,
        credential: { id: credential.id, publicKey: new Uint8Array(Buffer.from(key.publicKey, "base64")), counter: key.counter },
      }),
      catch: () => NOT_SIGNED,
    });
    if (!checked.verified) return yield* NOT_SIGNED;
    const kept = yield* sql.withTransaction(sql`update sign_in.passkey set counter = ${checked.authenticationInfo.newCounter} where id = ${key.id}`.pipe(Effect.andThen(
      sql`update sign_in.answer set passkey = ${credential.id}, public_key = ${key.publicKey}, assertion = ${JSON.stringify(credential.response)}::text::jsonb, signed_at = clock_timestamp() where id = ${id}::uuid and signed_at is null returning id`)));
    return kept.length ? row.statement : yield* refuse("ended", "This was done already.");
  });
  return { keys, ask, signed };
});
