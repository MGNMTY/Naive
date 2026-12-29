// A yes that is a person's stays a person's on Postgres: an assistant, or a program that speaks for somebody, cannot save a
// record as settled, approved or moved where only a person moves it. It waits as a draft, as on the business's files. The
// attacks are plain SQL sent as naive_app, past all of our own code, and the rules are held to what the files' door says.
//   node packages/naive/src/store/postgres/person-moves-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
import { readDataModel } from "../../records/index.ts";
import { routes } from "../../records/routes/routes.ts";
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
// A test plan is there, so no record type waits for one (./live-after-test.ts holds that rule).
before(async () => { await change("key-founder", "pre-registration", "plan", 0, { id: "plan", status: "draft" }); });
const live = (type: string, id: string): Promise<Value | undefined> => app.runPromise(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select * from sign_in(${"key-founder"}, ${null})`;
    return (yield* sql<{ value: Value }>`select value from version where type = ${type} and id = ${id} order by n desc limit 1`)[0]?.value;
  }));
}));
/** Whether an act was refused in these words. The driver keeps Postgres's own words under the error it gives. */
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });
/** Whether a lifecycle keeps this change for a person, whatever kind of decision the record type is. */
const own = async (type: string, was: Value | null, now: Value): Promise<boolean> => ((await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`
  select persons_own(${type}, ${was ? JSON.stringify(was) : null}::text::jsonb, ${JSON.stringify(now)}::text::jsonb, true) as own`))) as readonly { readonly own: boolean }[])[0]!.own;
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
  ] as const) test(`${what} is an assistant's to put forward, and waits only because of what a target is`, async () => {
    assert.equal(await tries("target-architecture", was, now), "waits");
    assert.equal(await own("target-architecture", was, now), false, "no lifecycle keeps it for a person");
  });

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
  // Nobody makes these active here, so there is no yes to wait for (as-given.sql).
  const NOT_HERE = /not made active here/;
  for (const via of [undefined, "program:4.2.4"]) test(`a signing key switched on and a permission put in force are refused${via ? ", from a program too" : ""}`, async () => {
    await refused(tries("signing-key", { status: "proposed", holder: "test-founder" }, { status: "active", holder: "test-founder" }, via), NOT_HERE);
    await refused(tries("permission", { status: "drafted" }, { status: "active" }, via), NOT_HERE);
  });
  test("a permission is not made active by the founder either, so none is ever given more reach", async () => {
    const id = "test-reach", was = { id, writes: ["finance/*"] };
    assert.ok((await change("key-founder", "permission", id, 0, { ...was, status: "drafted" })).saved);
    await refused(change("key-founder", "permission", id, 1, { ...was, status: "active" }), NOT_HERE);
    await refused(change("key-ai", "permission", id, 1, { id, status: "active", writes: ["*"] }), NOT_HERE);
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
    // A list is asked about in every state its record can be in, or in `open` where the record has no lifecycle of its own.
    const own = b.list === null ? undefined : BLOCKS.find((r) => r.record === b.record && r.list === null);
    for (const at of own ? Object.keys(own.states) : ["open"]) {
      const wrap = (s: string): Value => (b.list === null ? { id: "x", [b.at]: s } : { id: "x", [own?.at ?? "status"]: at, [b.list]: [{ [b.part_id ?? "id"]: "one", [b.at]: s }] });
      for (const from of [null, ...Object.keys(b.states)]) for (const to of Object.keys(b.states)) ask(b.record, from === null ? (b.list === null ? null : { id: "x", [own?.at ?? "status"]: at }) : wrap(from), wrap(to));
    }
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

// On files the data model says what kind of decision each record type is, and an AI's change to most of them is a draft.
// This business listed nothing in `gated`, and is held all the same.
describe("what a record type is decides whether an AI's change to it waits", () => {
  const PROGRAM = "program:13.1.1";
  /** What the business of these tests says about its own decisions. */
  let at = 0;
  const says = async (...classes: readonly Value[]): Promise<void> => { assert.ok((await change("key-founder", "decision-rights", "decision-rights", at++, { id: "decision-rights", classes })).saved); };

  test("every record type that waits on files waits here, and no other does", async () => {
    const model = readDataModel();
    const levels = new Map((JSON.parse(readFileSync(new URL("../../../template/governance/decision-rights.json", import.meta.url), "utf8")) as { readonly classes: readonly { readonly id: string; readonly level: string }[] }).classes.map((c) => [c.id, c.level]));
    const { moves, types } = JSON.parse(readFileSync(new URL("./person-moves.json", import.meta.url), "utf8")) as { readonly types: readonly { readonly type: string }[]; readonly moves: readonly { readonly type: string; readonly list: string; readonly rows: readonly string[] | null }[] };
    // A type the tables do not know is refused, as a test above says.
    const files = model.records.filter((r) => r.level === "venture" && r.id !== "venture" && types.some((t) => t.type === r.id));
    const holds = files.filter((r) => r.decision_class && ["escalate", "recommend-approve"].includes(levels.get(r.decision_class) ?? "escalate")).map((r) => r.id);
    assert.ok(holds.length > 60, `${holds.length} types wait on files`);
    const said = await app.runPromise(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return yield* sql.withTransaction(Effect.gen(function* () {
        yield* sql`select * from sign_in(${"key-ai"}, ${null})`;
        const out: Record<string, string> = {};
        for (const { id: type } of files) {
          const id = `test-class-${type}`;
          // A move no lifecycle has is refused before this is asked, so each record starts at its first state.
          const first = BLOCKS.find((b) => b.record === type && b.list === null), value: Record<string, unknown> = { id };
          const to = first?.moves.find((m) => [m.from].flat().includes("absent"))?.to;
          if (first && to) value[first.at] = to;
          const start = moves.find((m) => m.type === type && m.list === "" && !first)?.rows?.find((x) => x.startsWith("absent>"))?.split(">")[1];
          if (start) value["status"] = start;
          if (type === "people") value["people"] = [{ id: "test-founder", role: "founder" }]; // a list of people names a founder
          out[type] = ((yield* sql<{ did: Did }>`select change(${type}, ${id}, 0, ${JSON.stringify(value)}::text::json, null, null) as did`)[0]!.did).waits ? "waits" : "live";
        }
        return out;
      }));
    }));
    assert.deepEqual(holds.filter((t) => said[t] !== "waits"), []);
    // The rest may still wait because of where a lifecycle stands, which the tests above hold. A type no route leads to,
    // such as what Naive keeps about its own work, is one an AI cannot write on files at all, so here it waits.
    const routed = new Set(routes().map((r) => r.record));
    const plain = files.filter((r) => !r.decision_class && !moves.some((m) => m.type === r.id) && routed.has(r.id)).map((r) => r.id);
    assert.ok(plain.length > 60, `${plain.length} types are an AI's to change`);
    assert.deepEqual(plain.filter((t) => said[t] !== "live"), []);
  });

  test("a contract an AI changed is nobody's until the founder says yes", async () => {
    const id = "test-contract", now = { id, status: "draft", title: "Test value" };
    const { waits } = await change("key-ai", "contract", id, 0, now);
    assert.ok(waits);
    assert.equal(await live("contract", id), undefined);
    await refused(app.runPromise(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${"key-ai"}, ${null})`, sql`select decide(${waits}::uuid, true, null, null)`));
    })), /may not approve|only a person/);
    await app.runPromise(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${"key-founder"}, ${null})`, sql`select decide(${waits}::uuid, true, null, null)`));
    }));
    assert.deepEqual(await live("contract", id), now);
    // What the founder said yes to, no program works on by itself.
    assert.ok((await change("key-founder", "contract", id, 1, { ...now, title: "Test value, changed" }, PROGRAM)).waits);
  });

  test("a program keeps working on what it put forward itself, until a person touches it", async () => {
    const id = "test-own-draft", now = { id, status: "draft", title: "Test value" };
    assert.ok((await change("key-founder", "contract", id, 0, now, PROGRAM)).saved);
    assert.ok((await change("key-founder", "contract", id, 1, { ...now, title: "Test value, two" }, PROGRAM)).saved);
    assert.ok((await change("key-founder", "contract", id, 2, { ...now, title: "Test value, mine" })).saved, "the founder's own words");
    assert.ok((await change("key-founder", "contract", id, 3, { ...now, title: "Test value, four" }, PROGRAM)).waits);
  });
  test("an assistant does not, with its own key or on the founder's", async () => {
    assert.equal(await tries("contract", null, { status: "draft" }), "waits");
    assert.equal(await tries("contract", null, { status: "draft" }, "claude"), "waits");
  });
  test("a program's record that an assistant's draft was put to a person about is the person's to settle", async () => {
    const id = "test-asked", now = { id, status: "draft", title: "Test value" };
    assert.ok((await change("key-founder", "contract", id, 0, now, PROGRAM)).saved);
    const { waits } = await change("key-ai", "contract", id, 1, { ...now, title: "Test value, another" });
    await app.runPromise(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${"key-founder"}, ${null})`, sql`select decide(${waits!}::uuid, false, 'Test value', null)`));
    }));
    assert.ok((await change("key-founder", "contract", id, 1, { ...now, title: "Test value, three" }, PROGRAM)).waits);
  });
  test("a program does not write a public message by itself, which no lifecycle calls proposed", async () => assert.equal(await tries("marketing-message", null, { status: "draft" }, PROGRAM), "waits"));
  // On files nothing removes a record through the door, so what a person wrote is never an AI's to make disappear, whatever
  // kind of decision it is. What an AI wrote alone it may take back.
  for (const [who, key, via] of [["an assistant", "key-ai", null], ["a program that speaks for the founder", "key-founder", PROGRAM]] as const)
    test(`${who} takes back a record of a type with no decision class only where no person wrote in it`, async () => {
      const back = (id: string, n: number): Promise<unknown> => app.runPromise(Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${key}, ${via})`, sql`select take_back('competitor', ${id}, ${n}, 'Test value')`));
      }));
      const mine = `test-rival-${key}`, both = `${mine}-both`, own = `${mine}-own`;
      assert.ok((await change("key-founder", "competitor", mine, 0, { id: mine, name: "Test rival" })).saved);
      await refused(back(mine, 1), /only a person/);
      assert.ok((await change("key-founder", "competitor", both, 0, { id: both, name: "Test rival" })).saved);
      assert.ok((await change(key, "competitor", both, 1, { id: both, name: "Test rival, renamed" }, via)).saved, "as on files, new words for a rival are an AI's to write");
      await refused(back(both, 2), /only a person/);
      assert.ok((await change(key, "competitor", own, 0, { id: own, name: "Test rival" }, via)).saved);
      await back(own, 1);
    });
  test("an AI does not take back a contract", async () => {
    const id = "test-back-contract";
    assert.ok((await change("key-founder", "contract", id, 0, { id, status: "draft" })).saved);
    await refused(app.runPromise(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${"key-ai"}, ${null})`, sql`select take_back('contract', ${id}, 1, 'Test value')`));
    })), /only a person/);
  });

  test("the business may leave a kind of decision to Naive, but never one that is the founder's alone", async () => {
    assert.equal(await tries("naive-config", null, { note: "Test value" }), "waits");
    await says({ id: "security-loosening", level: "decide-inform" }, { id: "legal-or-terms", level: "decide" });
    assert.equal(await tries("naive-config", null, { note: "Test value" }), "live");
    assert.equal(await tries("contract", null, { status: "draft" }), "waits", "the founder decides what the business signs");
    await says({ id: "security-loosening", level: "escalate" });
    assert.equal(await tries("naive-config", null, { note: "Test value" }), "waits");
  });
  test("an AI cannot loosen the limits it works under", async () => {
    assert.ok((await change("key-ai", "decision-rights", "decision-rights", at, { id: "decision-rights", classes: [{ id: "security-loosening", level: "decide" }] })).waits);
    assert.ok((await change("key-founder", "decision-rights", "test-second", 0, { id: "test-second", classes: [{ id: "security-loosening", level: "decide" }] }, PROGRAM)).waits);
    assert.equal(await tries("naive-config", null, { note: "Test value" }), "waits");
  });
});
