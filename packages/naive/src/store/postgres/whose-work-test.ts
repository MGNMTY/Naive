// Two rules about who may write, held on Postgres as in a business folder. Only who asked for a hand-off and who claimed it
// write it, each their own part. An agent never rewords a goal a person adopted. The writes are plain SQL sent as
// naive_app, past all of our own code, and the rules are held to what a folder says (../../router/handoff-claim.ts and
// ../../engine/goals.ts) over every pair of the examples below.
//   node packages/naive/src/store/postgres/whose-work-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { goalWriteRefusal } from "../../engine/goals.ts";
import { typeAt } from "../../engine/program/records.ts";
import type { Goal, Handoff } from "../../records/types/records.d.ts";
import { handoffWriteRefusal } from "../../router/handoff-claim.ts";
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
const HANDOFF = "handoff", GOAL = "goal", ASKER = "strategy-agent", DOER = "it-agent", OTHER = "finance-agent", RUN = "run:one";
/** One change sent as plain SQL by whoever holds the key, by the agent that speaks when one does, in a run when it is one. */
const change = (key: string, via: string | null, type: string, id: string, from: number, value: Value, task: string | null = null): Promise<Did> => app.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(Effect.andThen(
  sql`select * from sign_in(${key}, ${via})`,
  Effect.map(sql<{ did: Did }>`select change(${type}, ${id}, ${from}, ${JSON.stringify({ ...value, id })}::text::json, null, ${task}) as did`, (rows) => rows[0]!.did)))));
const agent = (name: string, id: string, from: number, value: Value, task: string | null = null) => change("key-founder", `program:${name}`, HANDOFF, id, from, value, task);
const founder = (type: string, id: string, from: number, value: Value) => change("key-founder", null, type, id, from, value);
/** Whether an act was refused in these words. The driver keeps Postgres's own words under the error it gives. */
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });

const asked: Value = { id: "h", title: "Test value: a page", venture: "test-business", role: DOER, brief: "Test value", decision_classes: [], done_criteria: ["Test value"], status: "ready", attempts: 0, max_attempts: 2, run_cap: { minutes: 10 }, requested_by: ASKER };
const claimed: Value = { ...asked, status: "in-progress", claimed_by: DOER }, done: Value = { ...claimed, status: "done", evidence: [{ note: "Test value" }] };
const accepted: Value = { ...done, verification: { by: ASKER, outcome: "accepted" } };
const goal: Value = { id: "g", statement: "Test value: ten customers", kind: "outcome", value: 10, status: "active" };

describe("a hand-off is written by who asked for it and who claimed it", () => {
  test("another agent does not write it, before it is claimed or after", async () => {
    assert.ok((await agent(ASKER, "taken", 0, asked)).saved);
    await refused(agent(OTHER, "taken", 1, { ...asked, title: "Test value: other" }), /only its requester strategy-agent writes taken before it is claimed/);
    await refused(change("key-ai", null, HANDOFF, "taken", 1, { ...asked, title: "Test value: other" }), /only its requester strategy-agent writes taken before it is claimed/);
    assert.ok((await founder(HANDOFF, "taken", 1, claimed)).saved, "a person may write any hand-off");
    await refused(agent(OTHER, "taken", 2, done), /taken is claimed by it-agent/);
  });
  test("nobody claims one by writing it, and who claimed it does not accept its own work", async () => {
    assert.ok((await agent(ASKER, "own", 0, asked)).saved);
    await refused(agent(ASKER, "own", 1, claimed), /claimed only through the claim action/);
    await refused(agent(ASKER, "own-new", 0, claimed), /a new handoff is draft or ready and unclaimed/);
    assert.ok((await founder(HANDOFF, "own", 1, claimed)).saved);
    assert.ok((await agent(DOER, "own", 2, done)).saved);
    await refused(agent(DOER, "own", 3, { ...done, verification: { by: DOER, outcome: "accepted" } }), /may not verify its own work/);
    assert.ok((await agent(ASKER, "own", 3, accepted)).saved);
  });
  test("a run that claimed one carries it on, and another run does not", async () => {
    assert.ok((await founder(HANDOFF, "by-a-run", 0, { ...claimed, claimed_by: RUN })).saved);
    await refused(agent(OTHER, "by-a-run", 1, { ...done, claimed_by: RUN }, "run:two/9.1.1.1"), /by-a-run is claimed by run:one/);
    assert.ok((await agent(DOER, "by-a-run", 1, { ...done, claimed_by: RUN }, `${RUN}/8.1.1.1`)).saved);
  });
});

test("an agent does not reword a goal a person adopted, not even as a draft, and may propose another", async () => {
  assert.ok((await founder(GOAL, "adopted", 0, goal)).saved);
  await refused(change("key-ai", null, GOAL, "adopted", 1, { ...goal, value: 5 }), /adopted is active, so a person adopted its wording/);
  assert.ok((await change("key-ai", null, GOAL, "another", 0, { ...goal, status: "proposed", supersedes: "adopted" })).waits !== undefined);
  assert.ok((await founder(GOAL, "adopted", 1, { ...goal, value: 12 })).saved, "a person may");
});

/** The refusals of the tables, asked of the rule itself so that every pair can be tried. */
const inTables = async (rule: "handoff_refusal" | "goal_refusal", pairs: readonly (readonly [Value | null, Value])[], actor: string | null, who: string | null): Promise<readonly (string | null)[]> => {
  const rows = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`
    select case when ${rule} = 'goal_refusal' then goal_refusal(p -> 1 ->> 'id', nullif(p -> 0, 'null'), p -> 1) else handoff_refusal(p -> 1 ->> 'id', nullif(p -> 0, 'null'), p -> 1, ${actor}, ${who}) end as why
    from jsonb_array_elements(${JSON.stringify(pairs)}::text::jsonb) with ordinality x(p, n) order by n`)) as readonly { readonly why: string | null }[];
  return rows.map((r) => r.why);
};
/** Every example as it is and with each of its fields left out or changed, beside every other. */
const pairsOf = (examples: readonly Value[]): readonly (readonly [Value | null, Value])[] => {
  const near = examples.flatMap((v) => [v, ...Object.keys(v).filter((k) => k !== "id" && k !== "status").flatMap((k) => [Object.fromEntries(Object.entries(v).filter(([f]) => f !== k)), { ...v, [k]: "Test value: other" }])]);
  return [null, ...near].flatMap((was) => near.map((now) => [was, now] as const));
};
const agree = (pairs: readonly (readonly [Value | null, Value])[], tables: readonly (string | null)[], folder: (was: Value | null, now: Value) => string | null): void => {
  const apart = pairs.flatMap(([was, now], n) => (folder(was, now) === tables[n] ? [] : [{ was, now, folder: folder(was, now), tables: tables[n] }]));
  assert.deepEqual(apart.slice(0, 2), [], `${apart.length} of ${pairs.length} writes are judged another way than in a folder`);
};
test("an assistant hands over no page Naive did not look for, where a process searches the web itself", async () => {
  const rival = (url?: string): Value => ({ name: "Test rival", ...(url ? { sources: [{ url, read: "2026-12-01" }] } : {}) }), ours = "https://example.com/found", theirs = "https://example.com/theirs";
  const words = /Naive only uses its own search\. Ask it to search instead\. mentura_process with process [\d.]+ does\./;
  await refused(change("key-ai", null, "competitor", "searched", 0, rival(theirs)), words);
  await change("key-ai", null, "competitor", "named", 0, rival());
  assert.ok((await change("key-founder", "program:strategy", "competitor", "searched", 0, rival(ours), "run:one/1.1.2.1")).saved, "a run's own search passes");
  await refused(change("key-ai", null, "competitor", "searched", 1, rival(theirs)), words);
  await change("key-ai", null, "competitor", "searched", 1, { ...rival(ours), notes: "Test value" });
  assert.ok((await founder("competitor", "by-hand", 0, rival(theirs))).saved, "a person may");
});
test("the records an assistant hands over no page for are those a process fills from the web", async () => {
  const facts = JSON.parse(readFileSync(new URL("../../functions/programs-facts.json", import.meta.url), "utf8")) as { programs: { process: string; searches?: string[] }[] };
  const searched = new Map(facts.programs.flatMap((p) => (p.searches ?? []).map((place) => [typeAt(place), p.process] as const)).reverse());
  const here = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql<{ type: string; process: string }>`select type, process from searched() order by type`));
  assert.deepEqual(here.map((r) => [r.type, r.process]), [...searched].sort());
});

describe("the tables and a business folder give one answer, in the same words", () => {
  const rework = { ...asked, attempts: 1, verification: { by: ASKER, outcome: "rework" } }, handoffs = pairsOf([asked, { ...asked, status: "draft" }, claimed, { ...claimed, claimed_by: RUN }, done, accepted, rework, Object.fromEntries(Object.entries(asked).filter(([k]) => k !== "requested_by"))]);
  for (const [actor, who] of [[ASKER, ASKER], [DOER, DOER], [DOER, RUN], [OTHER, OTHER], [null, null]] as const) test(`for a hand-off written by ${actor ?? "an agent with no role"} as ${who ?? "nobody"}`, async () =>
    agree(handoffs, await inTables("handoff_refusal", handoffs, actor, who), (was, now) => handoffWriteRefusal({ stored: was as Handoff | null, input: now as Partial<Handoff>, person: false, ...(actor ? { actorId: actor } : {}), who })));
  test("for a goal written by an agent", async () => {
    const goals = pairsOf([goal, { ...goal, status: "proposed" }, { ...goal, status: "met", result: "Test value" }]), folder = (was: Value | null, now: Value) => goalWriteRefusal({ stored: was as Partial<Goal> | null, input: now as Partial<Goal>, person: false });
    // Whether a goal may move at all is the lifecycle's to say (`no_step`), for a person too, so those pairs are left to it.
    const kept = goals.filter(([was, now]) => !/ goes to | is not a goal status/.test(folder(was, now) ?? ""));
    agree(kept, await inTables("goal_refusal", kept, null, null), folder);
  });
});
