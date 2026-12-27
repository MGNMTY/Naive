// What a colleague writes, who may write a kind of record and not approve it, on a real local Postgres. Where an AI's change
// waits because of what the record is, such as a contract, theirs waits too. Every business and person is a test one.
//   node packages/naive/src/store/postgres/colleague-waits-test.ts
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { Records, RecordsLive, type Session, type Value } from "./records.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: "test-business", name: "Test business" },
  people: [
    { id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-founder-ai" },
    { id: "test-colleague", name: "Test colleague", role: "colleague", key: "key-colleague", aiKey: "key-colleague-ai" },
    { id: "test-lawyer", name: "Test lawyer", role: "lawyer", key: "key-lawyer" },
  ],
  rights: { founder: { "*": ["read", "write", "approve"] }, colleague: { "*": ["read", "write"] }, lawyer: { contract: ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
after(async () => { await app.dispose(); pg.stop(); });

const as = <A, E>(key: string, work: (_r: typeof Records.Service, _who: Session) => Effect.Effect<A, E, SqlClient.SqlClient>) => app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* work(r, yield* r.connect(key)); }));
const change = (key: string, type: string, id: string, base: number, value: Value) => as(key, (r, who) => r.change(who, { type, id, base, value, reads: [] }));
const decide = (key: string, draft: string, yes: boolean) => as(key, (r, who) => r.decide(who, draft, yes).pipe(Effect.as("done"), Effect.catch((e) => Effect.succeed("rule" in e ? e.rule : e._tag))));
const contract = (id: string, title: string): Value => ({ id, title, counterparty: "test-party", contract_type: "supply" });
const kept = async (id: string) => (await as("key-founder", (r, who) => r.list(who, "contract"))).find((r) => r.id === id);
const draftOf = (did: object): string => { assert.ok("waits" in did, JSON.stringify(did)); return did.waits as string; };

describe("a colleague who may write and not approve", () => {
  test("a contract they write waits, and counts once the founder says yes", async () => {
    const draft = draftOf(await change("key-colleague", "contract", "one", 0, contract("one", "As the colleague wrote it")));
    assert.equal(await kept("one"), undefined);
    assert.equal(await decide("key-colleague", draft, true), "no-right", "they do not say yes to it themselves");
    assert.equal(await decide("key-founder", draft, true), "done");
    const now = await kept("one"); assert.deepEqual([now?.value["title"], now?.approved], ["As the colleague wrote it", true]);
  });

  test("a change to a contract the founder wrote waits, and a no leaves it as it was", async () => {
    assert.ok("saved" in await change("key-founder", "contract", "two", 0, contract("two", "As the founder wrote it")));
    const draft = draftOf(await change("key-colleague", "contract", "two", 1, contract("two", "As the colleague wants it")));
    assert.equal((await kept("two"))?.value["title"], "As the founder wrote it");
    assert.equal(await as("key-founder", (r, who) => r.decide(who, draft, false, "TEST no").pipe(Effect.as("done"))), "done");
    assert.equal((await kept("two"))?.value["title"], "As the founder wrote it");
  });

  test("somebody other than the founder who may approve contracts may say yes, and what they write themselves counts at once", async () => {
    const draft = draftOf(await change("key-colleague", "contract", "three", 0, contract("three", "For the lawyer")));
    assert.equal(await decide("key-lawyer", draft, true), "done"); assert.equal((await kept("three"))?.person, "test-lawyer", "it is kept as the yes of whoever gave it");
    assert.ok("saved" in await change("key-lawyer", "contract", "four", 0, contract("four", "As the lawyer wrote it")));
  });

  test("they do not take back a contract the founder wrote", async () => {
    await change("key-founder", "contract", "back", 0, contract("back", "As the founder wrote it"));
    const back = (key: string) => as(key, (r, who) => r.as(who, Effect.flatMap(SqlClient.SqlClient, (s) => s`select take_back('contract', 'back', 1, 'TEST')`)).pipe(Effect.as("taken back"), Effect.catch((e) => Effect.succeed(String(e instanceof Error ? e.message : e)))));
    assert.notEqual(await back("key-colleague"), "taken back"); assert.equal(await back("key-founder"), "taken back");
  });

  test("what an AI may change without a person, a colleague may too", async () => {
    const note = (id: string) => ({ id, name: "TEST competitor", kind: "competitor" });
    assert.ok("saved" in await change("key-founder-ai", "competitor", "ai", 0, note("ai")));
    assert.ok("saved" in await change("key-colleague", "competitor", "colleague", 0, note("colleague")));
  });

  test("where the business left a kind of decision to Naive, a colleague's change counts at once as well", async () => {
    const note = { kits: [] };
    assert.ok("waits" in await change("key-colleague", "naive-config", "before", 0, note));
    assert.ok("saved" in await change("key-founder", "decision-rights", "decision-rights", 0, { register: "decision-rights", classes: [{ id: "security-loosening", owner: "architect", level: "decide-inform" }] }));
    assert.ok("saved" in await change("key-founder-ai", "naive-config", "ai", 0, note));
    assert.ok("saved" in await change("key-colleague", "naive-config", "colleague", 0, note));
  });
});
