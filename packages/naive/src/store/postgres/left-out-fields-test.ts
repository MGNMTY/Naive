// A field a rule clears by setting it to undefined is left out of the record on Postgres, as it is in a file: in a person's
// own write, and in the words they say yes with.
//   node packages/naive/src/store/postgres/left-out-fields-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "./records.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres();
after(() => pg.stop());

test("a field a rule sets to undefined is left out of the record, as it is in a file", async () => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: ["competitor"] })), Effect.provide(NodeFs)));
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  try {
    const left = await app.runPromise(Effect.gen(function* () {
      const r = yield* Records, me = yield* r.connect("key-founder"), ai = yield* r.connect("key-ai");
      const change = (who: typeof me, id: string, value: Value) => r.change(who, { type: "competitor", id, base: 0, value: { id, name: "Test rival", ...value }, reads: [] });
      yield* change(me, "written", { notes: undefined });
      const asked = yield* change(ai, "approved", {});
      if ("waits" in asked) yield* r.decide(me, asked.waits, true, undefined, { id: "approved", name: "Test rival, corrected", notes: undefined });
      return (yield* r.list(me, "competitor")).map((k) => k.value);
    }));
    assert.deepEqual(left, [{ id: "approved", name: "Test rival, corrected" }, { id: "written", name: "Test rival" }]);
  } finally { await app.dispose(); }
});
