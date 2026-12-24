// A SQLite file on a laptop, given as a Durable Object gives its own storage, so what runs there runs here.

import { DatabaseSync } from "node:sqlite";
import { Effect } from "effect";
import { StoreFailed } from "./timeline.ts";
import type { SqlStorage } from "./timeline-sql.ts";

/** Opened for as long as the scope lasts. Another connection's transaction is waited for. */
export const sqliteStorage = (path: string) => Effect.acquireRelease(
  Effect.try({ try: () => { const db = new DatabaseSync(path); db.exec("PRAGMA busy_timeout = 5000"); return db; }, catch: (cause) => new StoreFailed({ op: "open", cause }) }),
  (db) => Effect.sync(() => db.close()),
).pipe(Effect.map((db): SqlStorage => ({
  sql: { exec: (query, ...bindings) => { const rows = db.prepare(query).all(...bindings); return { toArray: () => rows }; } },
  transactionSync: (body) => {
    db.exec("BEGIN IMMEDIATE");
    try { const a = body(); db.exec("COMMIT"); return a; } catch (e) { if (db.isTransaction) db.exec("ROLLBACK"); throw e; }
  },
})));
