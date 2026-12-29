// A business that has just been begun knows what it is (./begin.ts), on a real local Postgres. Every business and person is a test one.
//   node packages/naive/src/store/postgres/begin-test.ts
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { beginBusiness, type Beginning, makeBegin } from "./begin.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { Records, RecordsLive, type Session, type Value } from "./records.ts";
import { makeTables } from "./tables.ts";

const pg = await startPostgres(), db = await pg.database();
const on = (role: string, maxConnections: number) => ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url(role, db)), maxConnections }))));
await pg.sql(db, makeTables.pipe(Effect.andThen(makeBegin), Effect.provide(NodeFs)));
const plain = (role: string) => ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url(role, db)), maxConnections: 4 }));
const owner = plain("owner"), begins = plain("naive_begin"), app = on("naive_app", 4);
after(async () => { await owner.dispose(); await begins.dispose(); await app.dispose(); pg.stop(); });

const START = ["strategy", "products", "marketing-and-sales"];
const of = (id: string, more: Partial<Beginning> = {}): Beginning => ({ business: { id, name: `Test business ${id}` }, founder: { id: `founder-${id}`, name: `Test founder ${id}`, key: `key-${id}`, aiKey: `ai-key-${id}` }, departments: START, ...more });
/** What came of it: the value, or the rule or kind of what refused it. */
const begin = (b: Beginning) => begins.runPromise(beginBusiness(b).pipe(Effect.map((r): string => `begun at ${r.n}`), Effect.catch((e) => Effect.succeed("rule" in e ? e.rule : e._tag))));
const as = <A, E>(key: string, work: (_r: typeof Records.Service, _who: Session) => Effect.Effect<A, E>) => app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* work(r, yield* r.connect(key)); }));
const itself = (key: string) => as(key, (r, who) => r.list(who, "venture"));
const rows = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<{ n: number }>(q)));

describe("a business is begun", () => {
  test("its founder finds one record of the business itself, in Discovery, written by them and in force", async () => {
    assert.equal(await begin(of("one")), "begun at 1");
    const all = await itself("key-one"); assert.equal(all.length, 1);
    const [r] = all, v = r!.value as Value;
    assert.deepEqual([r!.id, r!.person, r!.via, r!.approved], ["one", "founder-one", null, true]);
    assert.deepEqual([v["name"], v["phase"], v["status"], v["owner"], v["departments"]], ["Test business one", "discovery", "active", "self", START]);
    assert.deepEqual(v["functions"], Object.fromEntries(START.map((f) => [f, { owner: "founder-one" }])), "each function has one owner, by name");
  });

  test("one that cannot be written leaves nothing behind, and can be begun again", async () => {
    assert.equal(await begin(of("two", { departments: ["No Such Function!"] })), "SchemaInvalid");
    for (const t of ["business", "member", "access", "version"]) assert.equal((await rows(`select count(*)::int as n from ${t} where ${t === "business" ? "id" : "business"} = 'two'`))[0]!.n, 0, `nothing in ${t}`);
    assert.equal(await begin(of("two")), "begun at 1"); assert.equal((await itself("key-two")).length, 1);
  });

  test("begun twice at once, there is one business and one record of it", async () => {
    const got = await Promise.all([begin(of("three")), begin(of("three"))]);
    assert.deepEqual(got.toSorted(), ["already-begun", "begun at 1"]);
    assert.equal((await itself("key-three")).length, 1);
  });

  test("the founder of another business does not see it", async () => {
    await begin(of("four")); await begin(of("five"));
    assert.deepEqual((await itself("key-five")).map((r) => r.id), ["five"]);
  });

  test("the founder moves the phase, and their assistant can only propose it", async () => {
    await begin(of("six")); const [r] = await itself("key-six"), moved = { ...r!.value, phase: "validation", core: { promise: "Test promise" } };
    const change = (key: string) => as(key, (x, who) => x.change(who, { type: "venture", id: "six", base: 1, value: moved, reads: [] }));
    assert.ok("waits" in await change("ai-key-six")); assert.equal((await itself("key-six"))[0]!.value["phase"], "discovery");
    assert.ok("saved" in await change("key-six")); assert.equal((await itself("key-six"))[0]!.value["phase"], "validation");
  });

  test("from the first moment, what an AI writes in a contract waits for the founder, a new one as well as one the founder wrote", async () => {
    await begin(of("seven"));
    const contract = (id: string, title: string): Value => ({ id, title, counterparty: "test-party", contract_type: "supply" });
    const change = (key: string, id: string, base: number, title: string) => as(key, (r, who) => r.change(who, { type: "contract", id, base, value: contract(id, title), reads: [] }));
    const kept = () => as("key-seven", (r, who) => r.list(who, "contract")).then((all) => Object.fromEntries(all.map((c) => [c.id, c.value["title"]])));
    assert.ok("saved" in await change("key-seven", "theirs", 0, "As the founder wrote it"));
    const changed = await change("ai-key-seven", "theirs", 1, "As the AI wants it"), made = await change("ai-key-seven", "new", 0, "Made by the AI");
    assert.deepEqual([changed, made].map((c) => "waits" in c && c.asks), [true, true]);
    assert.deepEqual(await kept(), { theirs: "As the founder wrote it" }, "nothing the AI wrote counts yet");
    const refused = await as("ai-key-seven", (r, who) => r.decide(who, (made as { waits: string }).waits, true).pipe(Effect.as("said yes"), Effect.catch(() => Effect.succeed("refused"))));
    assert.equal(refused, "refused", "an AI cannot say the founder's yes");
    await as("key-seven", (r, who) => r.decide(who, (made as { waits: string }).waits, true));
    assert.deepEqual(await kept(), { theirs: "As the founder wrote it", new: "Made by the AI" });
  });

  test("a colleague who may write but not approve cannot change what the business says of itself: it waits for the founder", async () => {
    await begin(of("eight"));
    await owner.runPromise(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql`insert into role_right values ('eight', 'colleague', '*', 'read'), ('eight', 'colleague', '*', 'write')`;
      yield* sql`insert into person (id, name) values ('colleague-eight', 'Test colleague')`;
      yield* sql`insert into member (business, person, role) values ('eight', 'colleague-eight', 'colleague')`;
      yield* sql`insert into access select encode(sha256(convert_to('key-colleague', 'UTF8')), 'hex'), 'eight', 'colleague-eight', null`;
    }));
    const [r] = await itself("key-colleague");
    const change = await as("key-colleague", (x, who) => x.change(who, { type: "venture", id: "eight", base: 1, value: { ...r!.value, name: "Renamed by a colleague" }, reads: [] }));
    assert.ok("waits" in change); assert.equal((await itself("key-eight"))[0]!.value["name"], "Test business eight");
  });
});
