// A business on Postgres keeps a founder on its list of people, on a real server and sent as plain SQL past all of our
// own code: a `people` record that names nobody with a founding role is refused, as a version, as an AI's draft and in
// the words a person adds to their yes. The rule on files is `leavesNoFounder` in ../../engine/decisions.ts. The people
// are test data.
//   node packages/naive/src/store/postgres/people-founder-rows-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { PgClient } from "@effect/sql-pg";
import { Cause, Effect, Exit, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { roles } from "../../engine/venture-type.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres();
after(() => pg.stop());
type Who = { id: string; name: string; role: string };
const can = ["read", "write", "approve"] as const;
const boss: Who = { id: "test-founder", name: "Test Founder", role: "founder" }, baker: Who = { id: "test-person", name: "Test Person", role: "test-baker" };
const list = (...people: Who[]) => JSON.stringify({ venture: "test", mode: people.length > 1 ? "team" : "solo", people });

/** A business of its own, whose one person holds `role`. `gated` makes an AI's list wait as a draft. */
const business = async (role = "founder", gated: readonly string[] = ["people"]) => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test", name: "TEST" }, people: [{ ...boss, role, key: "test-key", aiKey: "test-key-ai" }], rights: { [role]: { "*": [...can] } }, gated: [...gated] })), Effect.provide(NodeFs)));
  const app = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }).pipe(Layer.orDie));
  /** Plain SQL in one transaction, signed in with a key: the last statement's rows, or the rule that refused it and its words. */
  const as = (key: string, statement: string, ...values: readonly unknown[]) => app.runPromise(Effect.exit(Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    return yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${key})`, sql.unsafe<Record<string, unknown>>(statement, values)));
  }))).then((x) => {
    if (Exit.isSuccess(x)) return { rows: x.value, refused: null };
    let e = Cause.squash(x.cause) as { message?: string; detail?: string; cause?: unknown; reason?: unknown } | undefined;
    const words: string[] = [], rules: string[] = [];
    for (; e; e = (e.cause ?? e.reason) as typeof e) { if (e.message) words.push(e.message); if (e.detail) rules.push(e.detail); }
    return { rows: [], refused: `${rules.join(" ")}: ${words.join(" ")}` };
  });
  const save = (key: string, from: number, value: string) => as(key, "select change('people', 'people', $1, $2::json, null, 'test') as did", from, value);
  const names = async () => (await as("test-key", "select value from version where type = 'people' order by n desc limit 1")).rows.map((r) => (r["value"] as { people: Who[] }).people.map((p) => p.id).join());
  /** Plain SQL as the owner of the tables, which is how a person is erased (erase.sql). Null when it went through. */
  const own = (q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q))).then(() => null, (e: unknown) => String(e));
  return { as, own, save, names, end: () => app.dispose() };
};

test("a list that names no founder is refused with the reason, and the one there stays", async () => {
  const b = await business();
  try {
    assert.equal((await b.save("test-key", 0, list(boss))).refused, null);
    const out = await b.save("test-key", 1, list(baker));
    assert.match(out.refused ?? "it was written", /last-approver/);
    assert.match(out.refused ?? "", /names no founder.*name at least one/);
    assert.deepEqual(await b.names(), ["test-founder"]);
    assert.equal((await b.save("test-key", 1, list(boss, baker))).refused, null, "one that keeps the founder is written");
  } finally { await b.end(); }
});

test("the first list is held to it too, and one with no people on it at all", async () => {
  const b = await business();
  try {
    for (const v of [list(baker), list(), '{"venture":"test"}', '{"people":"nobody"}']) assert.match((await b.save("test-key", 0, v)).refused ?? "it was written", /last-approver/, v);
    assert.deepEqual(await b.names(), []);
  } finally { await b.end(); }
});

test("an AI's list without a founder never waits as a draft, and a yes can't leave the founder out", async () => {
  const b = await business();
  try {
    await b.save("test-key", 0, list(boss));
    assert.match((await b.save("test-key-ai", 1, list(baker))).refused ?? "it waits as a draft", /last-approver/);
    const waits = await b.save("test-key-ai", 1, list(boss, baker));
    const draft = (waits.rows[0]?.["did"] as { waits?: string } | undefined)?.waits;
    assert.ok(draft, JSON.stringify(waits));
    assert.match((await b.as("test-key", "select decide($1::uuid, true, null, $2::json)", draft, list(baker))).refused ?? "the yes was taken", /last-approver/);
    assert.equal((await b.as("test-key", "select decide($1::uuid, true, null)", draft)).refused, null);
    assert.deepEqual(await b.names(), ["test-founder,test-person"]);
  } finally { await b.end(); }
});

test("every founding role of the role library counts, so a business changes hands in one step", async () => {
  const founding = roles().filter((r) => (r as { founder?: boolean }).founder).map((r) => r.id);
  assert.ok(founding.length >= 3, founding.join());
  const b = await business();
  try {
    let n = 0;
    for (const role of founding) assert.equal((await b.save("test-key", n++, list({ ...baker, id: `test-${role}`, role }, baker))).refused, null, role);
  } finally { await b.end(); }
});

test("a business that has no founder, such as one watched from outside, may keep any list", async () => {
  const b = await business("test-watcher");
  try { assert.equal((await b.save("test-key", 0, list(baker))).refused, null); } finally { await b.end(); }
});

test("the only list taken back shuts nobody out, and the next one names a founder too", async () => {
  const b = await business();
  try {
    await b.save("test-key", 0, list(boss));
    assert.equal((await b.as("test-key", "select take_back('people', 'people', 1, 'test')")).refused, null);
    assert.equal((await b.as("test-key", "select i_can('approve', '*') as ok")).rows[0]?.["ok"], true, "the founder still approves everything");
    assert.match((await b.save("test-key", 1, list(baker))).refused ?? "it was written", /last-approver/);
    assert.equal((await b.save("test-key", 1, list(boss))).refused, null);
  } finally { await b.end(); }
});

test("a founder's words can be erased from a list that is there", async () => {
  const b = await business();
  try {
    await b.save("test-key", 0, list(boss));
    const wiped = await b.own("update version set value = '{\"erased\": true}' where type = 'people'");
    assert.equal(wiped, null, "erasing a person changes what is stored in place, and is no new list");
  } finally { await b.end(); }
});

test("no other record is held to it", async () => {
  const b = await business();
  try { assert.equal((await b.as("test-key", "select change('team', 'test-team', 0, $1::json, null, 'test')", list(baker))).refused, null); } finally { await b.end(); }
});
