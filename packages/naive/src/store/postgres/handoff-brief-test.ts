// The short brief of a hand-off stands on the hand-off itself in a business kept on Postgres, and only somebody who may read
// the hand-off reads it (EE-707). In a folder it is a Markdown file beside the record, which the router writes from the same
// field (../../router/handoff-brief.ts, held by ../../interfaces/tests/handoff-brief-test.ts).
//   node packages/naive/src/store/postgres/handoff-brief-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs, VentureFs } from "../../core/effect/fs.ts";
import { splitBrief } from "../../router/handoff-brief.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { Records, RecordsLive, type Session, type Value } from "./records.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres(), db = await pg.database();
const eraseText = await Effect.runPromise(Effect.flatMap(VentureFs, (fs) => fs.readText(new URL("./erase.sql", import.meta.url).pathname)).pipe(Effect.provide(NodeFs)));
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: "test-business", name: "Test business" },
  people: [
    { id: "test-founder", name: "Test founder", role: "founder", key: "key-founder" },
    { id: "test-builder", name: "Test builder", role: "builder", key: "key-builder" },
    { id: "test-outsider", name: "Test outsider", role: "outsider", key: "key-outsider" },
  ],
  rights: { founder: { "*": ["read", "write", "approve"] }, builder: { handoff: ["read", "write"] }, outsider: { goal: ["read"] } }, gated: [],
})), Effect.andThen(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`do $e$ begin\n${eraseText}\nend $e$`))), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
after(async () => { await app.dispose(); await pg.stop(); });

const HANDOFF = "handoff", ASKER = "strategy-agent", DOER = "it-agent";
const BRIEF = "# Test value\n\n## Outcome\n\nA test page is there.\n\n## Work\n\nMake the test page.\n";
const asked = (id: string, more: Value = {}): Value => ({
  id, title: "Test value: a page", venture: "test-business", role: DOER, brief: `${id}.md`, brief_text: BRIEF, decision_classes: ["implementation-detail"],
  done_criteria: [{ id: "there", kind: "review", check: "Test value", reviewer: ASKER }], status: "ready", attempts: 0, max_attempts: 2, run_cap: "1h", requested_by: ASKER, ...more,
});
const as = <A, E>(key: string, work: (r: typeof Records.Service, who: Session) => Effect.Effect<A, E, SqlClient.SqlClient>): Promise<A> => app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* work(r, yield* r.connect(key)); }));
const change = (key: string, value: Value, base = 0) => as(key, (r, who) => r.change(who, { type: HANDOFF, id: String(value["id"]), base, value, reads: base ? "as before" : [] }));
const kept = async (key: string, id: string): Promise<Value | undefined> => (await as(key, (r, who) => r.list(who, HANDOFF))).find((r) => r.id === id)?.value;
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });

describe("the brief of a hand-off", () => {
  test("it is kept on the hand-off, word for word, in the same version", async () => {
    await change("key-founder", asked("one"));
    assert.equal((await kept("key-founder", "one"))?.["brief_text"], BRIEF);
  });

  test("whoever may read the hand-off reads it, and nobody else does", async () => {
    await change("key-founder", asked("two"));
    assert.equal((await kept("key-builder", "two"))?.["brief_text"], BRIEF);
    await refused(kept("key-outsider", "two"), /may not read handoff records/);
    const seen = await app.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(Effect.andThen(sql`select * from sign_in('key-outsider', null)`, sql`select 1 from version where type = ${HANDOFF}`))));
    assert.deepEqual(seen, []);
  });

  test("one with no words is refused, as in a folder", async () => {
    for (const brief_text of ["", "  \n"]) {
      assert.equal(splitBrief({ brief_text }).ok, false);
      await assert.rejects(change("key-founder", asked("three", { brief_text })));
    }
    assert.equal(await kept("key-founder", "three"), undefined);
  });

  test("a hand-off may still come without one", async () => {
    const { brief_text: _, ...without } = asked("four");
    await change("key-founder", { ...without, status: "draft" });
    assert.equal((await kept("key-founder", "four"))?.["brief_text"], undefined);
  });

  test("whoever asked may reword it until it is claimed, and then it stays as it was claimed, for a person too", async () => {
    await change("key-founder", asked("five"));
    const reworded = asked("five", { brief_text: `${BRIEF}\nWith a title.\n` }), claimed: Value = { ...reworded, status: "in-progress", claimed_by: DOER };
    await change("key-founder", reworded, 1);
    await change("key-founder", claimed, 2);
    await refused(change("key-founder", { ...claimed, brief_text: BRIEF }, 3), /five is claimed by it-agent, so its brief stays as it was claimed/);
    const { brief_text: _, ...without } = claimed;
    await refused(change("key-founder", without, 3), /its brief stays as it was claimed/);
    await change("key-founder", { ...claimed, status: "done" }, 3);
    assert.equal((await kept("key-founder", "five"))?.["brief_text"], reworded["brief_text"]);
  });

  test("a hand-off sent back for another try takes a new brief", async () => {
    await change("key-founder", asked("six"));
    await change("key-founder", asked("six", { status: "in-progress", claimed_by: DOER }), 1);
    await change("key-founder", asked("six"), 2);
    await change("key-founder", asked("six", { brief_text: `${BRIEF}\nAgain.\n` }), 3);
    assert.match(String((await kept("key-founder", "six"))?.["brief_text"]), /Again/);
  });

  test("words taken out of the records leave the brief as well", async () => {
    await change("key-founder", asked("seven", { brief_text: `${BRIEF}\nAsk Test Someone.\n` }));
    await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(sql`select * from erase('test-business', 'test-founder', ${sql.literal("array['Test Someone']")})`)));
    assert.match(String((await kept("key-founder", "seven"))?.["brief_text"]), /Ask \[erased\]/);
  });
});
