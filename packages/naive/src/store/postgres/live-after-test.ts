// A strategy document may be drafted at any time on Postgres too, and it goes live only once there is a test plan, the
// pre-registration (EE-700). The writes are plain SQL sent as naive_app with a person's or an AI's key, past all of our own
// code. The tables and a business folder read one list (../../engine/live-after.ts), and this holds them to one answer.
//   node packages/naive/src/store/postgres/live-after-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { LIVE_AFTER, liveWaitOf } from "../../engine/live-after.ts";
import { routes } from "../../records/routes/routes.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres();
after(() => pg.stop());
type Value = Readonly<Record<string, unknown>>;
type Did = { readonly saved?: object; readonly waits?: string };
const PLAN = "pre-registration", WHY = "Test value: we tried it before";
const WAITS = /goes live only once there is a test plan, and the test plan is missing: no record is live at strategy\/pre-registration/;
const REGISTERED = {
  status: "registered", registered_by: "Test founder", registered_at: "2026-12-28T00:00:00Z",
  thesis: { statement: "Test value: teams pay", falsified_if: "Test value: fewer than three pay" },
  assumptions: [{ id: "a", statement: "Test value", criticality: "high", uncertainty: "high", measures: ["m"] }],
  method: { who: "Test value", how_many: 1, recruitment: "Test value", asked_or_observed: "Test value" },
  measures: [{ id: "m", statement: "Test value", threshold: { operator: ">=", value: 1, unit: "Test value", set_by: "Test founder" }, judged_by: "2027-01-31" }],
  exclusions: [{ statement: "Test value", why: "Test value" }],
  on_pass: { action: "persevere", what: "Test value" }, on_fail: { action: "pivot", what: "Test value" },
};
const vision = { statement: "Test value: every team" };
const VENTURE = { id: "test-business", name: "Test business", parent: null, phase: "discovery", owner: "test-founder", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false } };

let made = 0;
/**
 * A business of its own with nothing in it: its founder, an AI of theirs, a colleague who may write and not approve, and an
 * adviser who may not see a test plan. The owner of its tables is no superuser, as on Neon.
 */
const business = async () => {
  const db = await pg.database(), owner = `naive_live_owner_${process.pid}_${made += 1}`;
  await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (sql) => Effect.all([sql.unsafe(`create role ${owner}`), sql.unsafe(`alter database ${db} owner to ${owner}`)])));
  const on = <A, E>(role: string, startupParameters: Record<string, string>, work: Effect.Effect<A, E, SqlClient.SqlClient>): Promise<A> =>
    Effect.runPromise(work.pipe(Effect.provide(PgClient.layer({ url: Redacted.make(pg.url(role, db)), maxConnections: 1, startupParameters }))));
  await on("owner", { role: owner }, makeTables.pipe(Effect.andThen(found({
    business: { id: "test-business", name: "Test business" },
    people: [
      { id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" },
      { id: "test-colleague", name: "Test colleague", role: "colleague", key: "key-colleague" },
      { id: "test-adviser", name: "Test adviser", role: "adviser", key: "key-adviser" },
    ],
    rights: { founder: { "*": ["read", "write", "approve"] }, colleague: { "*": ["read", "write"] }, adviser: { swot: ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  const as = <A, E>(key: string, via: string | null, work: (sql: SqlClient.SqlClient) => Effect.Effect<A, E>): Promise<A> => on("naive_app", {}, Effect.flatMap(SqlClient.SqlClient, (sql) =>
    sql.withTransaction(Effect.andThen(sql`select * from sign_in(${key}, ${via})`, work(sql)))));
  const change = (key: string, type: string, id: string, from: number, value: Value, despite: string | null = null, via: string | null = null): Promise<Did> => as(key, via, (sql) => Effect.map(
    sql<{ did: Did }>`select change(${type}, ${id}, ${from}::int, ${JSON.stringify({ ...value, id })}::text::json, null, null, null, ${despite}) as did`, (rows) => rows[0]!.did));
  /** A yes to a draft, in the person's own words when they give some. */
  const yes = (draft: string | undefined, despite: string | null = null, words: Value | null = null) => as("key-founder", null, (sql) =>
    sql`select decide(${draft ?? null}::uuid, true, null, ${words && JSON.stringify(words)}::text::json, null, null, ${despite})`);
  const kept = (type: string) => as("key-founder", null, (sql) => sql<{ person: string; despite: Value | null }>`select person, despite from version where type = ${type} order by id, n`);
  const drafts = (type: string) => as("key-founder", null, (sql) => Effect.map(sql`select draft from draft where type = ${type} and verdict is null`, (rows) => rows.length));
  const plan = async (value: Value = { status: "draft" }) => { assert.ok((await change("key-founder", PLAN, "t", 0, value)).saved); };
  return { as, change, yes, kept, drafts, plan };
};
/** Whether an act was refused in these words. The driver keeps Postgres's own words under the error it gives. */
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });
const TYPES = Object.keys(LIVE_AFTER);
/** A record of a type that waits, which is live and not only proposed. */
const live = (type: string): Value => LIVE_AFTER[type]?.open_at === undefined ? { statement: "Test value" } : { name: "Test value", status: "active" };

describe("before there is a test plan", () => {
  test("an AI drafts every strategy document and makes none live, whatever kind of decision it is", async () => {
    const b = await business();
    for (const type of TYPES) for (const [key, via] of [["key-ai", null], ["key-founder", "program:strategy"]] as const) {
      const did = await b.change(key, type, via === null ? "a" : "p", 0, live(type), WHY, via);
      assert.ok(did.waits, `${type}: ${JSON.stringify(did)}`);
      assert.deepEqual(await b.kept(type), [], type);
    }
  });

  test("a person's own document is refused, the words say what is missing, and nothing is kept", async () => {
    const b = await business();
    for (const type of TYPES) {
      await refused(b.change("key-founder", type, "a", 0, live(type)), WAITS);
      assert.deepEqual([await b.kept(type), await b.drafts(type)], [[], 0], type);
    }
  });

  test("a person's yes is refused and the draft goes on waiting, until the plan is there", async () => {
    const b = await business(), { waits } = await b.change("key-ai", "swot", "s", 0, { strengths: [] });
    await refused(b.yes(waits), WAITS);
    assert.deepEqual([await b.kept("swot"), await b.drafts("swot")], [[], 1]);
    await b.plan();
    await b.yes(waits);
    assert.deepEqual(await b.kept("swot"), [{ person: "test-founder", despite: null }]);
  });

  test("a colleague whose document waits for a yes anyway may draft it, and one whose document would go live may not", async () => {
    const b = await business();
    assert.ok((await b.change("key-colleague", "vision", "v", 0, vision)).waits);
    await refused(b.change("key-colleague", "swot", "s", 0, { strengths: [] }), WAITS);
  });

  test("a person makes it live anyway by saying why, which is kept with that version alone", async () => {
    const b = await business(), despite = { why: WHY, missing: ["record strategy/pre-registration"] };
    assert.ok((await b.change("key-founder", "vision", "v", 0, vision, `  ${WHY}  `)).saved);
    await refused(b.change("key-founder", "vision", "v", 1, { ...vision, note: "Test value" }), WAITS);
    const { waits } = await b.change("key-ai", "swot", "s", 0, { strengths: [] });
    await b.yes(waits, WHY);
    assert.deepEqual([await b.kept("vision"), await b.kept("swot")], [[{ person: "test-founder", despite }], [{ person: "test-founder", despite }]]);
    await b.plan();
    assert.ok((await b.change("key-founder", "vision", "v", 1, { ...vision, note: "Test value" }, WHY)).saved);
    assert.equal((await b.kept("vision"))[1]?.despite, null, "nothing was in the way, so nothing was passed");
  });

  test("a reason that is empty is none", async () => {
    const b = await business(), { waits } = await b.change("key-ai", "swot", "s", 0, { strengths: [] });
    await refused(b.change("key-founder", "vision", "v", 0, vision, "   "), WAITS);
    await refused(b.yes(waits, "   "), WAITS);
  });

  test("what never waits is written: a bet, an interview, feedback, a test of an idea, a price or a solution, a company deal", async () => {
    const b = await business();
    for (const type of ["bet", "validation-interview", "validation-feedback", "validation-plan", "validation-pricing", "validation-solution", "corporate-transaction"])
      assert.ok((await b.change("key-founder", type, "a", 0, type === "corporate-transaction" ? { status: "proposed" } : { statement: "Test value" })).saved, type);
  });
});

describe("what counts as live, and as a test plan", () => {
  test("an initiative that is only proposed does not wait, and one that is active does, also in the words of a yes", async () => {
    const b = await business();
    assert.ok((await b.change("key-founder", "strategic-initiative", "none", 0, { name: "Test value" })).saved);
    assert.ok((await b.change("key-founder", "strategic-initiative", "i", 0, { name: "Test value", status: "proposed" })).saved);
    await refused(b.change("key-founder", "strategic-initiative", "i", 1, { name: "Test value", status: "active" }), WAITS);
    const { waits } = await b.change("key-ai", "strategic-initiative", "j", 0, { name: "Test value", status: "proposed" });
    await refused(b.yes(waits, null, { id: "j", name: "Test value", status: "active" }), WAITS);
    await b.yes(waits);
  });

  test("a plan counts whatever its status, a draft of one does not, and one that is taken back counts no more", async () => {
    for (const value of [{ status: "draft" }, REGISTERED]) {
      const b = await business();
      await b.plan(value);
      assert.ok((await b.change("key-founder", "vision", "v", 0, vision)).saved, value.status);
    }
    const b = await business();
    assert.ok((await b.change("key-ai", PLAN, "t", 0, { status: "draft" })).waits);
    await refused(b.change("key-founder", "vision", "v", 0, vision), /the test plan is missing: strategy\/pre-registration is written and waits for a person/);
    const other = await business();
    await other.plan();
    await other.as("key-founder", null, (sql) => sql`select take_back(${PLAN}, 't', 1, 'Test value')`);
    await refused(other.change("key-founder", "vision", "v", 0, vision), WAITS);
  });

  test("somebody who may not see a test plan gets the same answer", async () => {
    const b = await business();
    await refused(b.change("key-adviser", "swot", "s", 0, { strengths: [] }), WAITS);
    await b.plan();
    assert.ok((await b.change("key-adviser", "swot", "s", 0, { strengths: [] })).saved);
  });
});

describe("which businesses and which record types", () => {
  test("it holds only while the business runs Strategy, and while nothing says which functions it runs", async () => {
    const b = await business();
    await refused(b.change("key-founder", "vision", "v", 0, vision), WAITS);
    for (const [n, departments, waits] of [[0, ["it"], false], [1, ["it", "strategy"], true], [2, undefined, false]] as const) {
      await b.change("key-founder", "venture", "test-business", n, { ...VENTURE, ...(departments && { departments }) });
      const write = b.change("key-founder", "vision", `v${n}`, 0, vision);
      if (waits) await refused(write, WAITS); else assert.ok((await write).saved, String(departments));
    }
  });

  test("the tables hold the list a folder reads, for every record type", async () => {
    const b = await business(), every = [...new Set(routes().filter((r) => r.kind === "record").map((r) => r.record))].sort();
    const held = await b.as("key-founder", null, (sql) => sql<{ type: string }>`select t.type from jsonb_array_elements_text(${JSON.stringify(every)}::text::jsonb) t(type) where live_wait(t.type, '{"status":"active"}') is not null order by 1`);
    assert.deepEqual(held.map((r) => r.type), every.filter((type) => liveWaitOf(type) !== null));
  });
});
