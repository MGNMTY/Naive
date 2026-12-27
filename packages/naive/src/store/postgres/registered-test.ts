// What a person registered stays as registered on Postgres, whoever writes and by whatever door: a test's results wait
// until it is registered (EE-220), and a bet's claim stays once it, or a test of it, is registered (EE-221). The writes are
// plain SQL sent as naive_app with a person's or an assistant's key, past all of our own code. The runner's question is
// answered through the runner. The rules are held to what a business folder says (../../engine/pre-registration.ts and
// ../../engine/bets.ts), over every pair of the examples below.
//   node packages/naive/src/store/postgres/registered-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { betWriteRefusal } from "../../engine/bets.ts";
import { preRegistrationRefusal } from "../../engine/pre-registration.ts";
import type { Bet, PreRegistration } from "../../records/types/records.d.ts";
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
type Did = { readonly saved?: object; readonly waits?: string };
type Sql = SqlClient.SqlClient;
const TEST = "pre-registration", BET = "bet";
/** One act sent as plain SQL by whoever holds the key. */
const as = <A, E>(key: string, work: (sql: Sql) => Effect.Effect<A, E>): Promise<A> => app.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.withTransaction(Effect.andThen(sql`select * from sign_in(${key}, ${null})`, work(sql)))));
const changed = (sql: Sql, type: string, id: string, from: number, value: Value) =>
  Effect.map(sql<{ did: Did }>`select change(${type}, ${id}, ${from}, ${JSON.stringify({ ...value, id })}::text::json, null, null) as did`, (rows) => rows[0]!.did);
const change = (key: string, type: string, id: string, from: number, value: Value): Promise<Did> => as(key, (sql) => changed(sql, type, id, from, value));
const decide = (draft: string, words: Value | null = null): Promise<unknown> => as("key-founder", (sql) => sql`select decide(${draft}, true, null, ${words && JSON.stringify(words)}::text::json)`);
/** Whether an act was refused in these words. The driver keeps Postgres's own words under the error it gives. */
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });
/** Saves each value as the founder, one version after the other. */
const saved = async (type: string, id: string, ...values: readonly Value[]): Promise<void> => { for (const [n, v] of values.entries()) assert.ok((await change("key-founder", type, id, n, v)).saved, `version ${n + 1} of ${id} is saved`); };

const plan: Value = {
  id: "t", status: "draft", thesis: { statement: "Test value: teams pay", falsified_if: "Test value: fewer than three of ten pay" },
  assumptions: [{ id: "will-pay", statement: "Test value", criticality: "high", uncertainty: "high" }],
  method: { who: "Test value: teams", how_many: 10, recruitment: "Test value: cold", asked_or_observed: "Test value: a demo" },
  measures: [{ id: "paid", statement: "Test value", threshold: { operator: ">=", value: 3, set_by: "test-founder" }, judged_by: "2026-12-20" }],
  exclusions: [{ statement: "Test value: a compliment" }], on_pass: { action: "persevere", what: "Test value" }, on_fail: { action: "pivot", what: "Test value" },
};
const NAMED = { registered_at: "2026-12-01T09:00:00Z", registered_by: "test-founder" };
const registered: Value = { ...plan, ...NAMED, status: "registered" }, observed = { measure: "paid", observed: 4, at: "2026-12-20", by: "test-founder" };
const verdict = { outcome: "pass", by: "test-founder", at: "2026-12-20" };
const withResults: Value = { ...registered, results: [observed] };

const bet: Value = {
  id: "b", kind: "forecast", statement: "Test value: small teams reach a million", status: "proposed", owner: "test-founder", falsified_by: "Test value: under ten percent did",
  claim: { population: "Test value: teams", measure: "Test value: the share", comparator: ">=", threshold: { value: 10, unit: "%", set_by: "test-founder" }, resolves_by: "2027-06-30", source: "Test value: filings" },
  confidence: [{ p: 0.3, set_by: "test-founder", at: "2026-12-01", data_seen: "before-access" }],
};
const fixed: Value = { ...bet, ...NAMED, status: "registered" }, came = { outcome: "happened", by: "test-founder", at: "2027-06-30" };
const without = (v: Value, ...keys: readonly string[]): Value => Object.fromEntries(Object.entries(v).filter(([k]) => !keys.includes(k)));

describe("a test's results wait until it is registered", () => {
  test("a new test that already carries results is refused, whoever writes it", async () => {
    await refused(change("key-founder", TEST, "early", 0, { ...plan, results: [observed] }), /written after the test is registered, not before/);
    await refused(change("key-ai", TEST, "early", 0, { ...plan, results: [observed] }), /written after the test is registered, not before/);
    await refused(change("key-founder", TEST, "early", 0, { ...plan, verdict }), /written after the test is registered, not before/);
  });
  test("a new test marked registered with its results in the same write is refused", () => refused(change("key-founder", TEST, "at-once", 0, withResults), /written after the test is registered, not before/));
  test("results on a draft are refused, and the words a person adds to an assistant's draft are judged too", async () => {
    await saved(TEST, "drafted", plan);
    await refused(change("key-founder", TEST, "drafted", 1, { ...plan, results: [observed] }), /drafted is draft: a result/);
    const { waits } = await change("key-ai", TEST, "suggested", 0, plan);
    assert.ok(waits, "an assistant's test waits for a person");
    await refused(decide(waits, { ...plan, id: "suggested", results: [observed] }), /written after the test is registered, not before/);
  });
  test("a test with something missing is not registered, and one that is whole takes its results and one verdict", async () => {
    await refused(change("key-founder", TEST, "holes", 0, { ...registered, exclusions: [], measures: [{ id: "paid" }] }), /measure paid has no threshold.*no date it is judged by.*what does not count as evidence/);
    await refused(change("key-founder", TEST, "nobody", 0, without(registered, "registered_by")), /only a person registers a test/);
    await saved(TEST, "whole", plan, registered, withResults, { ...withResults, status: "judged", verdict });
    await refused(change("key-founder", TEST, "whole", 4, { ...withResults, status: "judged", verdict: { ...verdict, outcome: "fail" } }), /a verdict is written once/);
  });
});

describe("what was registered stays", () => {
  test("the line to pass, a result already written and the way back to a draft are refused, and a deviation is not", async () => {
    await saved(TEST, "kept", plan, registered, withResults);
    await refused(change("key-founder", TEST, "kept", 3, { ...withResults, measures: [{ ...(plan["measures"] as Value[])[0], threshold: { operator: ">=", value: 1, set_by: "test-founder" } }] }), /was registered at .* by test-founder, so what stands in measures/);
    await refused(change("key-founder", TEST, "kept", 3, { ...withResults, results: [{ ...observed, observed: 9 }] }), /what stands in results/);
    await refused(change("key-founder", TEST, "kept", 3, plan), /does not move to draft/);
    await refused(change("key-founder", TEST, "kept", 3, without(withResults, "status")), /does not move to draft/);
    assert.ok((await change("key-founder", TEST, "kept", 3, { ...withResults, deviations: [{ at: "2026-12-05", what: "Test value", why: "Test value", by: "test-founder" }] })).saved);
  });
  test("a registered test that was taken back is not written anew under its name", async () => {
    await saved(TEST, "taken", plan, registered);
    await as("key-founder", (sql) => sql`select take_back(${TEST}, 'taken', 2, 'Test value')`);
    await refused(change("key-founder", TEST, "taken", 2, { ...plan, results: [observed] }), /does not move to draft/);
  });
  test("a registered bet keeps its claim, and is resolved once by a person", async () => {
    await saved(BET, "claimed", bet, fixed);
    await refused(change("key-founder", BET, "claimed", 2, { ...fixed, statement: "Test value: an easier claim" }), /claimed was registered at .*what stands in statement/);
    await refused(change("key-founder", BET, "claimed", 2, { ...fixed, status: "supported" }), /with nothing observed/);
    await refused(change("key-ai", BET, "claimed", 2, { ...fixed, status: "supported", resolution: came }), /only a person writes status, resolution/);
    assert.ok((await change("key-founder", BET, "claimed", 2, { ...fixed, status: "supported", resolution: came })).saved);
    await refused(change("key-founder", BET, "claimed", 3, { ...fixed, status: "supported", resolution: { ...came, outcome: "did-not-happen" } }), /an outcome is written once/);
  });
  test("an assistant puts no odds on a bet, and may draft one without", async () => {
    await refused(change("key-ai", BET, "odds", 0, bet), /only a person writes confidence/);
    assert.ok((await change("key-ai", BET, "odds", 0, without(bet, "confidence"))).waits);
  });
  test("a registered test fixes the claim of the bet it tests, and a withdrawn one no longer does", async () => {
    await saved(BET, "tested", bet);
    await saved(TEST, "of-the-bet", { ...plan, tests: ["tested"] }, { ...registered, tests: ["tested"] });
    await refused(change("key-founder", BET, "tested", 1, { ...bet, statement: "Test value: an easier claim" }), /tested is tested by of-the-bet/);
    assert.ok((await change("key-founder", BET, "tested", 1, { ...bet, note: "Test value" })).saved, "what is not the claim may change");
    assert.ok((await change("key-founder", TEST, "of-the-bet", 2, { ...registered, tests: ["tested"], status: "withdrawn" })).saved);
    assert.ok((await change("key-founder", BET, "tested", 2, { ...bet, statement: "Test value: another claim" })).saved);
  });
  test("a bet's claim does not change in the moment its test is registered", async () => {
    await saved(BET, "raced", bet);
    await saved(TEST, "racing", { ...plan, tests: ["raced"] });
    let open = (): void => {}, late: Promise<Did> | undefined;
    const started = new Promise<void>((go) => { open = go; });
    const first = as("key-founder", (sql) => changed(sql, TEST, "racing", 1, { ...registered, tests: ["raced"] }).pipe(Effect.tap(() => Effect.sync(open)), Effect.tap(() => Effect.sleep("400 millis"))));
    await started;
    late = change("key-founder", BET, "raced", 1, { ...bet, statement: "Test value: an easier claim" });
    const [, second] = await Promise.allSettled([first, late]);
    assert.equal(second.status, "rejected", "the change of the claim waited, saw the registered test and was refused");
  });
});

/** Whether the tables refuse a write, asked of the rule itself so that every pair can be tried. */
const inTables = async (type: string, pairs: readonly (readonly [Value | null, Value])[], person: boolean): Promise<readonly (string | null)[]> => {
  const rows = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`
    select not_as_registered(${type}, coalesce(p -> 1 ->> 'id', ''), case when p -> 0 <> 'null' then p -> 0 end, p -> 1, ${person}) as why
    from jsonb_array_elements(${JSON.stringify(pairs)}::text::jsonb) with ordinality x(p, n) order by n`)) as readonly { readonly why: string | null }[];
  return rows.map((r) => r.why);
};
/** Every example beside every other, as what stood and what is written over it. */
const pairsOf = (examples: readonly Value[]): readonly (readonly [Value | null, Value])[] => [null, ...examples].flatMap((was) => examples.map((now) => [was, now] as const));
/** Each example as it is, with each of its fields left out, and with each of its fields changed. */
const near = (examples: readonly Value[], lists: readonly string[]): readonly Value[] => examples.flatMap((v) => [v, ...Object.keys(v).filter((k) => k !== "id" && k !== "status").flatMap((k) => [
  without(v, k), ...(lists.includes(k) ? [{ ...v, [k]: [...(v[k] as readonly unknown[]), { note: "Test value: one more" }] }] : [{ ...v, [k]: typeof v[k] === "string" ? "Test value: other" : v[k] }]),
])]);
const agree = async (type: string, pairs: readonly (readonly [Value | null, Value])[], person: boolean, folder: (was: Value | null, now: Value) => string | null): Promise<void> => {
  const tables = await inTables(type, pairs, person);
  const apart = pairs.flatMap(([was, now], n) => ((folder(was, now) === null) === (tables[n] === null) ? [] : [{ was, now, folder: folder(was, now), tables: tables[n] }]));
  assert.deepEqual(apart.slice(0, 3), [], `${apart.length} of ${pairs.length} writes are judged another way than in a folder`);
};

describe("the tables and a business folder give one answer", () => {
  const tests = near([plan, registered, withResults, { ...withResults, status: "judged", verdict }, { ...registered, status: "superseded", superseded_by: "later" }, { ...registered, status: "withdrawn" }, { ...plan, thesis: {}, method: {}, measures: [{ id: "paid" }] }, { ...registered, measures: [] }], ["results", "assumptions", "measures", "exclusions"]);
  test("for a test, over every pair of examples", () => agree(TEST, pairsOf(tests), true, (was, now) => preRegistrationRefusal({ stored: was as Partial<PreRegistration> | null, input: now as Partial<PreRegistration> })));
  const rule = { ...without(bet, "claim", "falsified_by"), kind: "selection-rule", rule: { back: "Test value", do_not_back: "Test value", observable_test: "Test value" } };
  const bets = near([bet, fixed, { ...fixed, status: "supported", resolution: came }, { ...fixed, status: "refuted", resolution: came }, { ...fixed, status: "superseded", superseded_by: "later" }, { ...bet, status: "withdrawn" }, { ...bet, premises: ["b"] }, { ...fixed, kind: "causal" }, { ...rule, ...NAMED, status: "registered" }], ["confidence"]);
  for (const person of [true, false]) test(`for a bet written by ${person ? "a person" : "an agent"}, over every pair of examples`, () =>
    agree(BET, pairsOf(bets), person, (was, now) => betWriteRefusal({ stored: was as Partial<Bet> | null, input: now as Partial<Bet>, person })));
});
