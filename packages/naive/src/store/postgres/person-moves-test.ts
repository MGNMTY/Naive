// A yes that is a person's stays a person's on Postgres: an assistant, or a program that speaks for somebody, cannot save a
// record as settled, approved or moved where only a person moves it. It waits as a draft, as on the business's files. The
// attacks are plain SQL sent as naive_app, past all of our own code, and the rules are held to what the files' door says.
//   node packages/naive/src/store/postgres/person-moves-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import "../../engine/agents/workers.ts"; // hands every kind's door to `admitWrite`
import { BLOCKS } from "../../engine/kinds/blocks.ts";
import { decisionAdmission } from "../../engine/kinds/decision.ts";
import { KINDS } from "../../engine/kinds/index.ts";
import { admitWrite } from "../../platform/graph/admit.ts";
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
/** Whether an act was refused in these words. The driver keeps Postgres's own words under the error it gives. */
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });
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
const meeting = (status: string, topic = "Test value: prices"): Value => ({ status: "open", agenda: [{ id: "a", topic, status }] });
const part = { id: "p", slot: { record: "test" }, origin: { kind: "original" }, value: "Test value" }, theirs = { ...part, accepted_by: "test-founder", accepted_at: "2026-12-01" };
const target = (...parts: readonly Value[]): Value => ({ parts });

describe("a yes that is a person's stays a person's", () => {
  for (const [what, type, was, now] of [
    ["a new decision that says the founder decided it", "decision-record", null, settled],
    ["an open decision marked decided", "decision-record", open, settled],
    ["an open decision that only names who approved it", "decision-record", open, { ...open, provenance: signed }],
    ["a decided decision opened again", "decision-record", settled, open],
    ["a decision withdrawn in the founder's name", "decision-record", open, { ...open, status: "withdrawn", withdrawn_by: "test-founder" }],
    ["new words in a decision the founder decided", "decision-record", settled, { ...settled, answer: "Test value: ninety a month" }],
    ["another name under a decision the founder decided", "decision-record", settled, { ...settled, provenance: { ...signed, approved_by: "test-other" } }],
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

  // Inside a record's lists each item stands on its own.
  for (const [what, was, now] of [
    ["a part of the target accepted in the founder's name", target(part), target(theirs)],
    ["a new part that comes accepted", target(), target(theirs)],
    ["a part that only names when it was accepted", target(part), target({ ...part, accepted_at: "2026-12-01" })],
    ["other words in a part the founder accepted", target(theirs), target({ ...theirs, value: "Test value, changed" })],
    ["a part the founder accepted taken out", target(theirs), target()],
    ["the whole list of accepted parts taken out", target(theirs), {}],
    ["an accepted part under a second one with its id", target(theirs), target({ ...theirs, value: "Test value, changed" }, theirs)],
    ["the concept of operations accepted", { parts: [], concept_of_operations: part }, { parts: [], concept_of_operations: theirs }],
    ["an accepted concept of operations reworded", { parts: [], concept_of_operations: theirs }, { parts: [], concept_of_operations: { ...theirs, value: "Test value, changed" } }],
  ] as const) test(`${what} waits for a person`, async () => {
    assert.equal(await tries("target-architecture", was, now), "waits", "written with the assistant's own key");
    assert.equal(await tries("target-architecture", was, now, "program:1.1.5"), "waits", "written by a program that speaks for the founder");
  });
  for (const [what, was, now] of [
    ["a new part of the target nobody accepted", target(theirs), target(theirs, { ...part, id: "q" })],
    ["other words in a part nobody accepted", target({ ...part, id: "q" }, theirs), target({ ...part, id: "q", value: "Test value, changed" }, theirs)],
  ] as const) test(`${what} is still an assistant's to write`, async () => assert.equal(await tries("target-architecture", was, now), "live"));

  test("an agenda item that is pending is an assistant's to work", async () => assert.equal(await tries("meeting", meeting("pending"), meeting("done")), "live"));

  // What Naive's own code may put forward, an assistant may not: on files its write is held, and so it is here.
  test("a move that is Naive's code's or a person's waits when an assistant makes it, and is live from a program", async () => {
    const policy = BLOCKS.find((b) => b.record === "policy")!, move = policy.moves.find((m) => policy.events[m.on]?.by === "code-or-person" && [m.from].flat().includes("absent"));
    assert.ok(move, "a policy is put forward by code or a person");
    const now = { [policy.at]: move.to };
    assert.equal(await tries("policy", null, now), "waits", "written with the assistant's own key");
    assert.equal(await tries("policy", null, now, "program:13.1.1"), "live", "written by a program that speaks for the founder");
  });
  test("an assistant's key stays an assistant's when it says it is a program", async () => {
    const policy = BLOCKS.find((b) => b.record === "policy")!, first = policy.moves.find((m) => [m.from].flat().includes("absent"))!.to;
    assert.ok((await change("key-ai", "policy", "test-policy-1", 0, { id: "test-policy-1", [policy.at]: first }, "program:13.1.1")).waits);
  });
  for (const via of [undefined, "program:4.2.4"]) test(`a signing key switched on waits for a person${via ? ", from a program too" : ""}`, async () =>
    assert.equal(await tries("signing-key", { status: "proposed", holder: "test-founder" }, { status: "active", holder: "test-founder" }, via), "waits"));
  test("an active permission given more reach waits for a person", async () => {
    const id = "test-reach", was = { id, writes: ["finance/*"] };
    for (const [n, status] of ["drafted", "active"].entries()) assert.ok((await change("key-founder", "permission", id, n, { ...was, status })).saved);
    assert.ok((await change("key-ai", "permission", id, 2, { id, status: "active", writes: ["*"] })).waits);
  });
  test("a record type the tables have no list for is refused, from an assistant and from a program", async () => {
    await refused(change("key-ai", "test-new-type", "test-1", 0, { id: "test-1", status: "approved" }), /know no record type test-new-type/);
    await refused(change("key-founder", "test-new-type", "test-1", 0, { id: "test-1", status: "approved" }, "program:4.2.4"), /know no record type test-new-type/);
  });
  // A move no lifecycle has is nobody's: on files it is refused for a person too.
  for (const [what, type, was, now] of [
    ["a decided decision set aside", "decision-record", settled, { ...settled, status: "deferred" }],
    ["a goal that was met called dropped", "goal", { statement: "Test value", status: "met" }, { statement: "Test value", status: "dropped" }],
    ["an agenda item that was done opened again", "meeting", meeting("done"), meeting("pending")],
    ["an agenda item that names no id", "meeting", meeting("done"), { status: "open", agenda: [{ topic: "Test value", status: "done" }] }],
    ["a status that does not exist", "goal", { statement: "Test value", status: "active" }, { statement: "Test value", status: "test-status" }],
    ["a new connection that is connected already", "connection", null, { status: "connected" }],
  ] as const) test(`${what} is refused, for the founder, for an assistant and for a program`, async () => {
    for (const [key, via] of [["key-founder", null], ["key-ai", null], ["key-founder", "program:4.2.4"]] as const) {
      const id = `test-row-${++made}`;
      if (was) assert.ok((await change("key-founder", type, id, 0, { ...was, id })).saved);
      await refused(change(key, type, id, was ? 1 : 0, { ...now, id }, via), /does not go from|cannot be judged/);
    }
  });
  /** One statement sent as the founder. */
  const founder = (say: (sql: SqlClient.SqlClient) => Effect.Effect<unknown, unknown>): Promise<unknown> => app.runPromise(Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    return yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${"key-founder"}, ${null})`, say(sql)));
  }));
  test("a yes to a draft in other words that make such a move is refused, and the draft still waits", async () => {
    const id = "test-row-words", was = { id, statement: "Test value", status: "active" };
    assert.ok((await change("key-founder", "goal", id, 0, was)).saved);
    const draft = (await change("key-ai", "goal", id, 1, { ...was, status: "met" })).waits!;
    const answer = (status: string): Promise<unknown> => founder((sql) => sql`select decide(${draft}::uuid, true, null, ${JSON.stringify({ ...was, status })}::text::json)`);
    await refused(answer("proposed"), /does not go from/);
    await answer("met");
    assert.equal((await live("goal", id))?.["status"], "met");
  });
  test("a record that was taken back may start again", async () => {
    const id = "test-row-back", was = { id, statement: "Test value", status: "dropped" };
    assert.ok((await change("key-founder", "goal", id, 0, was)).saved);
    await founder((sql) => sql`select take_back('goal', ${id}, 1, 'Test value')`);
    assert.ok((await change("key-founder", "goal", id, 1, { ...was, status: "proposed" })).saved);
  });
  for (const [what, type, value] of [["a decision the founder decided", "decision-record", settled], ["a target with a part the founder accepted", "target-architecture", target(theirs)]] as const)
    test(`${what} is not an assistant's to take back`, async () => {
      const id = `test-back-${++made}`;
      assert.ok((await change("key-founder", type, id, 0, { ...value, id })).saved);
      for (const [key, via] of [["key-ai", null], ["key-founder", "program:4.2.4"]] as const) await refused(app.runPromise(Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${key}, ${via})`, sql`select take_back(${type}, ${id}, 1, 'Test value')`));
      })), /only a person/);
    });

  for (const [what, type, was, now] of [
    ["a new open decision", "decision-record", null, open],
    ["other words for an open decision", "decision-record", open, { ...open, answer: "Test value: nine a month" }],
    ["an open decision set aside", "decision-record", open, { ...open, status: "deferred" }],
    ["a goal proposed", "goal", null, { statement: "Test value", status: "proposed" }],
    ["a new document nobody signed", "artifact", null, { title: "Test value" }],
    ["other words in a document nobody signed", "artifact", { title: "Test value" }, { title: "Test value, changed" }],
    ["a record type with no lifecycle", "competitor", { name: "Test rival" }, { name: "Test rival, renamed" }],
  ] as const) test(`${what} is still an assistant's to write`, async () => assert.equal(await tries(type, was, now), "live"));

  test("the person's own write of all of these is live at once", async () => {
    for (const [type, value] of [["decision-record", settled], ["goal", { status: "met", status_by: "test-founder" }], ["venture", { phase: "scale" }]] as const) assert.ok((await change("key-founder", type, `test-own-${type}`, 0, value)).saved);
  });
});

// The door of the business's files is asked the same, for every record type with a lifecycle, every two of its states and
// both kinds of writer: an assistant with its own key, and a program that speaks for the founder.
test("every move the files' door keeps from an assistant or a program waits here too, and every one it lets through is live", async () => {
  const asks: { readonly type: string; readonly who: "assistant" | "program"; readonly was: Value | null; readonly now: Value; readonly live: boolean; readonly row: boolean }[] = [];
  const ask = (type: string, was: Value | null, now: Value): void => {
    for (const who of ["assistant", "program"] as const) {
      const call = { actor: "agent", acting: true, id: null, program: who === "program" };
      // A decision's door is asked by its own name, because the router measures a late answer with it.
      const said = type === "decision-record" ? decisionAdmission(was, now, call, { late: false, override: null }) : admitWrite(type, was, now, call);
      assert.ok(said, `${type} has a door`);
      // What only the runner itself may report, that an exercise finished say, waits here: the tables cannot tell the runner from another program.
      const reports = said.then === "pass" && said.events.some((e) => typeof BLOCKS.find((b) => b.record === type)?.events[e.kind]?.by === "object");
      asks.push({ type, who, was, now, live: said.then === "pass" && !reports, row: !(said.then === "refuse" && said.rule === "no-row") });
    }
  };
  for (const b of BLOCKS) {
    const wrap = (s: string): Value => (b.list === null ? { id: "x", [b.at]: s } : { id: "x", status: "open", [b.list]: [{ [b.part_id ?? "id"]: "one", [b.at]: s }] });
    for (const from of [null, ...Object.keys(b.states)]) for (const to of Object.keys(b.states)) ask(b.record, from === null ? (b.list === null ? null : { id: "x", status: "open" }) : wrap(from), wrap(to));
  }
  for (const id of ["connection", "permission", "role"]) {
    const states = Object.keys(KINDS.find((k) => k.id === id)!.states).filter((x) => x !== "absent");
    for (const from of [null, ...states]) for (const to of states) if (from !== to) ask(id, from === null ? null : { id: "x", status: from }, { id: "x", status: to });
  }
  for (const from of [null, "open", "deferred", "decided", "withdrawn"]) for (const to of ["open", "deferred", "decided", "withdrawn"]) ask("decision-record", from === null ? null : { id: "x", status: from }, { id: "x", status: to });
  const parts: readonly Value[] = [part, theirs, { ...part, value: "Test value, changed" }, { ...theirs, value: "Test value, changed" }];
  for (const was of [null, ...parts]) for (const now of [null, ...parts]) ask("target-architecture", target(...(was ? [was] : [])), target(...(now ? [now] : [])));
  const got = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql<{ n: number; own: boolean; row: boolean }>`
    select n::int, no_step(a ->> 'type', nullif(a -> 'was', 'null'), a -> 'now') is null as row, persons_own(a ->> 'type', nullif(a -> 'was', 'null'), a -> 'now', a ->> 'who' = 'assistant') as own from jsonb_array_elements(${JSON.stringify(asks)}::text::jsonb) with ordinality x(a, n)`)) as readonly { readonly n: number; readonly own: boolean; readonly row: boolean }[];
  assert.equal(got.length, asks.length);
  assert.deepEqual(got.filter((g) => g.row !== asks[g.n - 1]!.row).map((g) => { const a = asks[g.n - 1]!; return `${a.type}: ${JSON.stringify(a.was)} to ${JSON.stringify(a.now)} ${a.row ? "is" : "is not"} a step on files`; }), []);
  assert.ok(asks.length > 3000, `${asks.length} moves`);
  const wrong = got.filter((g) => g.own === asks[g.n - 1]!.live).map((g) => { const a = asks[g.n - 1]!; return `${a.type}, ${a.who}: ${JSON.stringify(a.was)} to ${JSON.stringify(a.now)} is ${a.live ? "live" : "a person's"} on files`; });
  assert.deepEqual(wrong, []);
});
