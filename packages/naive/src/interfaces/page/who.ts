// Who is at the page: a person whose browser holds a live sign-in, the short keys that sign-in opens their businesses with, and
// how an answer is kept as theirs.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { MailStatement, Statement } from "./statement.ts";

/** Whose browser it is, and the token of its sign-in. */
export type Who = { readonly person: string; readonly token: string };
/** A key of the signed-in person to one of their businesses, and what their role there lets them do. */
export type Key = { readonly business: string; readonly called: string; readonly person: string; readonly key: string; readonly writes: readonly string[]; readonly approves: readonly string[] };

/** A sign-in that ended opens nothing, and neither does a role that ended (./page.sql, `keys`). */
export const keysOf = Effect.fnUntraced(function* (who: Who, stays: string) {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql<Key>`select * from sign_in.keys(${who.token}, ${stays}::interval)`;
});
/** Keeps one press of a button, once. The person and the sign-in are the session's own, read as it is kept, so one that ended since keeps nothing. */
export const keep = Effect.fnUntraced(function* (who: Who, s: Statement | MailStatement) {
  const sql = yield* SqlClient.SqlClient;
  return (yield* sql`insert into sign_in.answer (id, business, person, session, code, statement) select ${s.id}::uuid, ${s.business}, s."userId", s."id", ${s.code}, ${JSON.stringify(s)}::text::jsonb from sign_in."session" s where s."token" = ${who.token} and sign_in.live(s."expiresAt", s."updatedAt") on conflict (id) do nothing returning id`).length > 0;
});
