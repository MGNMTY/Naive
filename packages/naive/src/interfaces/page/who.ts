// Who is at the page: a person whose browser holds a live sign-in, and the short keys that sign-in opens their businesses with.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";

/** Whose browser it is, and the token of its sign-in. */
export type Who = { readonly person: string; readonly token: string };
/** A key of the signed-in person to one of their businesses, and what their role there lets them do. */
export type Key = { readonly business: string; readonly called: string; readonly person: string; readonly key: string; readonly writes: readonly string[]; readonly approves: readonly string[] };

/** A sign-in that ended opens nothing, and neither does a role that ended (./page.sql, `keys`). */
export const keysOf = Effect.fnUntraced(function* (who: Who, stays: string) {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql<Key>`select * from sign_in.keys(${who.token}, ${stays}::interval)`;
});
