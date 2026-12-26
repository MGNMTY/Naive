// A yes that is a person's stays a person's on Postgres: an assistant, or a program that speaks for somebody, cannot save a
// record as settled, approved or moved where only a person moves it. It waits as a draft, as on the business's files. The
// attacks are plain SQL sent as naive_app, past all of our own code, and the rules are held to what the files' door says.
//   node packages/naive/src/store/postgres/person-moves-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { BLOCKS } from "../../engine/kinds/blocks.ts";
import { decisionAdmission } from "../../engine/kinds/decision.ts";
import { describeBlock, recordAdmission } from "../../engine/kinds/record-kind.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }));
after(async () => { await app.dispose(); await pg.stop(); });

type Value = Readonly<Record<string, unknown>>;
type Did = { readonly saved?: object; readonly waits?: string; readonly unchanged?: object };
/** One change sent as plain SQL by whoever holds the key, with a name for the program that speaks when one does. */
const change = (key: string, type: string, id: string, from: number, value: Value, via: string | null = null): Promise<Did> => app.runPromise(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select * from sign_in(${key}, ${via})`;
    return (yield* sql<{ did: Did }>`select change(${type}, ${id}, ${from}, ${JSON.stringify(value)}::text::json, null, null) as did`)[0]!.did;
  }));
}));
const live = (type: string, id: string): Promise<Value | undefined> => app.runPromise(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select * from sign_in(${"key-founder"}, ${null})`;
    return (yield* sql<{ value: Value }>`select value from version where type = ${type} and id = ${id} order by n desc limit 1`)[0]?.value;
  }));
}));
let made = 0;
/** What becomes of an assistant's write over a record a person left like `was`. */
const tries = async (type: string, was: Value | null, now: Value, via?: string): Promise<"waits" | "live"> => {
  const id = `test-${++made}`;
  if (was) assert.ok((await change("key-founder", type, id, 0, { ...was, id })).saved, "the person's own write is live");
  const did = await change(via ? "key-founder" : "key-ai", type, id, was ? 1 : 0, { ...now, id }, via ?? null);
  if (did.waits) assert.deepEqual(await live(type, id), was ? { ...was, id } : undefined, "what waits changed nothing");
  return did.waits ? "waits" : "live";
};

const open: Value = { question: "Test value: what do we charge?", status: "open", answer: "Test value: ten a month", provenance: { drafted_by: { kind: "agent" } } };
const signed = { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-12-01T09:00:00Z", phase: "discovery" };
const settled: Value = { ...open, status: "decided", provenance: signed };

describe("a yes that is a person's stays a person's", () => {
  for (const [what, type, was, now] of [
    ["a new decision that says the founder decided it", "decision-record", null, settled],
    ["an open decision marked decided", "decision-record", open, settled],
    ["an open decision that only names who approved it", "decision-record", open, { ...open, provenance: signed }],
    ["a decision withdrawn in the founder's name", "decision-record", open, { ...open, status: "withdrawn", withdrawn_by: "test-founder" }],
    ["new words in a decision the founder decided", "decision-record", settled, { ...settled, answer: "Test value: ninety a month" }],
    ["another name under a decision the founder decided", "decision-record", settled, { ...settled, provenance: { ...signed, approved_by: "test-other" } }],
    ["a decided decision opened again", "decision-record", settled, open],
    ["a goal called met", "goal", { statement: "Test value", status: "active" }, { statement: "Test value", status: "met" }],
    ["a goal that says who settled it", "goal", { statement: "Test value", status: "active" }, { statement: "Test value", status: "active", status_by: "test-founder" }],
    ["a version committed", "version-scope", { version: "1.0.0", status: "proposed" }, { version: "1.0.0", status: "committed", committed_by: "test-founder" }],
    ["a business moved to its next phase", "venture", { name: "Test business", phase: "discovery" }, { name: "Test business", phase: "validation" }],
    ["a worker switched on", "worker", { status: "proposed" }, { status: "active" }],
    ["a role made lasting", "role", { status: "temporary" }, { status: "durable" }],
    ["a permission put in force", "permission", { status: "drafted" }, { status: "active" }],
    ["a connection called connected", "connection", { status: "declared" }, { status: "connected" }],
    ["a document that names who approved it", "artifact", { title: "Test value" }, { title: "Test value", approved_by: "test-founder" }],
  ] as const) test(`${what} waits for a person`, async () => {
    assert.equal(await tries(type, was, now), "waits", "written with the assistant's own key");
    assert.equal(await tries(type, was, now, "program:4.2.4"), "waits", "written by a program that speaks for the founder");
  });

  for (const [what, type, was, now] of [
    ["a new open decision", "decision-record", null, open],
    ["other words for an open decision", "decision-record", open, { ...open, answer: "Test value: nine a month" }],
    ["an open decision set aside", "decision-record", open, { ...open, status: "deferred" }],
    ["a goal proposed", "goal", null, { statement: "Test value", status: "proposed" }],
    ["a record type with no lifecycle", "competitor", { name: "Test rival" }, { name: "Test rival, renamed" }],
  ] as const) test(`${what} is still an assistant's to write`, async () => assert.equal(await tries(type, was, now), "live"));

  test("the person's own write of all of these is live at once", async () => {
    for (const [type, value] of [["decision-record", settled], ["goal", { status: "met", status_by: "test-founder" }], ["venture", { phase: "scale" }]] as const) assert.ok((await change("key-founder", type, `test-own-${type}`, 0, value)).saved);
  });
});

// The door of the business's files is asked the same, for every record type with a lifecycle and every two of its states.
test("every move the files' door keeps from a program waits here too, and every one it lets through is live", async () => {
  const runner = { kind: "system", id: "runner" } as const, asks: { readonly type: string; readonly was: Value | null; readonly now: Value; readonly live: boolean }[] = [];
  for (const b of BLOCKS.filter((x) => x.list === null)) for (const from of [null, ...Object.keys(b.states)]) for (const to of Object.keys(b.states)) {
    const was = from === null ? null : { id: "x", [b.at]: from }, now = { id: "x", [b.at]: to };
    // What only the runner itself may report, that an exercise finished say, waits here: the tables cannot tell the runner from an assistant that uses its name.
    const said = recordAdmission(b, describeBlock(b), was, now, runner), reports = said.then === "pass" && said.events.some((e) => typeof b.events[e.kind]?.by === "object");
    asks.push({ type: b.record, was, now, live: said.then === "pass" && !reports });
  }
  for (const from of [null, "open", "deferred", "decided", "withdrawn"]) for (const to of ["open", "deferred", "decided", "withdrawn"]) {
    const was = from === null ? null : { id: "x", status: from }, now = { id: "x", status: to };
    asks.push({ type: "decision-record", was, now, live: decisionAdmission(was, now, { actor: "agent", acting: true, id: null }, { late: false, override: null }).then === "pass" });
  }
  const got = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql<{ n: number; own: boolean }>`
    select n::int, persons_own(a ->> 'type', nullif(a -> 'was', 'null'), a -> 'now') as own from jsonb_array_elements(${JSON.stringify(asks)}::text::jsonb) with ordinality x(a, n)`)) as readonly { readonly n: number; readonly own: boolean }[];
  assert.equal(got.length, asks.length);
  assert.ok(asks.length > 1500, `${asks.length} moves`);
  const wrong = got.filter((g) => g.own === asks[g.n - 1]!.live).map((g) => { const a = asks[g.n - 1]!; return `${a.type}: ${String(a.was?.["status"] ?? "new")} to ${String(a.now["status"])} is ${a.live ? "a program's" : "a person's"} on files`; });
  assert.deepEqual(wrong, []);
});
