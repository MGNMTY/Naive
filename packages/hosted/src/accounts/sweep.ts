// Removes what has ended. Nothing below opens anything once its time is over, but the rows stay until somebody takes them
// away, and a stranger can make them: a question for a passkey is a row. No timer runs it, because a timer is one more part
// in the Cloudflare account. It runs after a request that may have made a row, at most once in ten minutes.
import { Clock, Effect } from "effect";
import type { Database } from "./rows.ts";

const EVERY = 600_000;
/** An assistant that introduced itself this long ago, and that nobody lets in now, may introduce itself again. */
const FORGOTTEN_AFTER = 90 * 86_400_000;

const ENDED = [
  `delete from "verification" where "expiresAt" < ?1`,
  `delete from "deviceCode" where "expiresAt" < ?1`,
  `delete from "oauthRefreshToken" where "expiresAt" < ?1 or "sessionId" is null`,
  // Made on a page, and never said yes to at the command line that asked for it.
  `delete from "passkey" where "name" = 'waiting' and "createdAt" < ?1 and "id" not in (select "about" from "deviceCode" where "about" is not null)`,
  // What a session let in goes with it (0003).
  `delete from "session" where "expiresAt" < ?1`,
];
const FORGOTTEN = `delete from "oauthClient" where "createdAt" < ?1 and "clientId" not in (select "client" from "letIn") and "clientId" not in (select "clientId" from "oauthRefreshToken")`;

export const sweep = Effect.fn("hosted/sweep")(function* (db: Database) {
  const now = yield* Clock.currentTimeMillis, iso = (millis: number) => new Date(millis).toISOString();
  const runs = (sql: string, ...values: readonly (string | number)[]) => Effect.tryPromise(() => db.prepare(sql).bind(...values).run());
  // Whoever writes this row is the one who sweeps, until it ends.
  const mine = yield* Effect.tryPromise(() => db.prepare(`insert into "codeCount" ("who", "until", "count") values ('sweep', ?, 1) on conflict do nothing returning "who"`).bind((Math.floor(now / EVERY) + 1) * EVERY).first<{ who: string }>());
  if (mine === null) return;
  yield* runs(`delete from "codeCount" where "until" <= ?`, now);
  yield* Effect.forEach(ENDED, (sql) => runs(sql, iso(now)), { discard: true });
  yield* runs(FORGOTTEN, iso(now - FORGOTTEN_AFTER));
});
