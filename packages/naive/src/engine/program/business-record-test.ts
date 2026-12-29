// The business's own record on Postgres: which phase it is in and which functions it runs. In a folder that is
// venture.json. On a database it is a `venture` record like any other, so a hand-written rule (./rule-files.ts) can ask
// for the phase or the functions there too. A business that has no such record is refused by name, and nothing is guessed.
//
// Real: a Postgres of the test's own with its tables and rights, the runner and the durable engine, and the nine rules
// the functions ship. Made up: the business and the one activity, on Finance 9.1.1.
//   node packages/naive/src/engine/program/business-record-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted, Result } from "effect";
import type { SqlError } from "effect/sql/SqlError";
import type { NaiveError } from "../../core/effect/errors.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { CODE_STEPS as CAPABILITIES } from "../../functions/capabilities/code-steps.ts";
import { CODE_STEPS as CUSTOMER_SERVICE } from "../../functions/customer-service/code-steps.ts";
import { CODE_STEPS as IT } from "../../functions/it/code-steps.ts";
import { CODE_STEPS as MARKETING } from "../../functions/marketing-and-sales/code-steps.ts";
import { CODE_STEPS as PRODUCTS } from "../../functions/products/code-steps.ts";
import { CODE_STEPS as RISK } from "../../functions/risk-and-compliance/code-steps.ts";
import { CODE_STEPS as STRATEGY } from "../../functions/strategy/code-steps.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type RecordsShape, type Session } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { departmentsOf, phaseOf } from "../workflow-facts.ts";
import type { CodeStep, Test } from "./code.ts";
import { onPostgres } from "./postgres-keeper.ts";
import { activity, asWhen, process as programFor, task, type Rec } from "./program.ts";
import { onRecords } from "./rule-files.ts";
import { startRun } from "./start.ts";
import "../../router/router.ts";

const TODAY = "2027-05-01", FOUNDER = "test-key-founder", THEIR_AI = "test-key-ai", REQUESTS = "operations/requests";
process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;
const pg = await startPostgres();
after(() => { pg.stop(); });

const business = (over: Readonly<Record<string, unknown>> = {}) => ({
  id: "test", name: "Test", parent: null, phase: "discovery", owner: "self", status: "active",
  layers: { purpose: false, knowledge: false, operations: false, evidence: false }, departments: ["strategy", "finance"], core: { promise: "Test promise", competence: "Test competence" }, ...over,
});
const by = (step: string, run: Test): CodeStep => ({ element: null, from: "finance/test", step, kind: "test", run });
const isPast: Test = Effect.fnUntraced(function* (ctx) { const phase = yield* phaseOf(ctx.dir); return { holds: phase === "beachhead", why: `the business is at ${phase}` }; });
const twoFunctions: Test = Effect.fnUntraced(function* (ctx) { const n = (yield* departmentsOf(ctx.dir)).length; return { holds: n > 1, why: `the business runs ${n} functions` }; });
const finance = { id: "9.1.1", level: 3, apqc: { name: "Perform planning, budgeting and forecasting" } };
const asks = (run: Test) => programFor(finance, { activities: { "9.1.1.1": activity({
  title: "Test", entry: { says: "a day begins", reads: [], holds: () => true }, exit: { says: "it asked", reads: [REQUESTS], check: (f) => ({ ok: !!f.records.get(REQUESTS)?.length, why: "it asked" }) },
  when: [asWhen(by("9.1.1.1", run))],
  tasks: { "9.1.1.1.N1": task.code.compute({ title: "Ask", reads: [], writes: REQUESTS, compute: (): readonly Rec[] => [{ id: "asked", value: { id: "asked", wants: "budget", about: "Test", from: "9.1.1.1", raised: TODAY, status: "requested" } }] }) },
}) } });

/** A business of one founder on a database of its own, its own record changed only with a person's yes. */
const inBusiness = async <A, E>(work: (_x: {
  readonly records: RecordsShape; readonly founder: Session;
  /** Runs an activity that is needed when this rule holds, and says how the run ended and what its line says. */
  readonly run: (_rule: Test) => Effect.Effect<{ readonly outcome: string; readonly said: string; readonly asked: boolean }, NaiveError | SqlError>;
}) => Effect.Effect<A, E>): Promise<A> => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "test", name: "Test" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER, aiKey: THEIR_AI }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: ["venture"],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const rt = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 6 }))));
  try {
    const held = await rt.context();
    return await runPromise(Effect.gen(function* () {
      const records = yield* Records, founder = yield* records.connect(FOUNDER);
      const services = yield* Effect.context<VentureServices>();
      const run = (rule: Test) => Effect.gen(function* () {
        const did = yield* onPostgres(FOUNDER, () => startRun(asks(rule), "/no-folder", { saved: {} }));
        assert.ok(did.kind === "ran", "the run starts");
        const requests = yield* records.list(founder, "request").pipe(Effect.orDie);
        return { outcome: did.trace.outcome, said: `${did.trace.why} ${did.trace.lines.map((l) => l.note).join(" ")}`, asked: requests.length > 0 };
      }).pipe(Effect.provideContext(held), Effect.provideContext(services));
      return yield* work({ records, founder, run });
    }).pipe(Effect.provideContext(held)) as Effect.Effect<A, NaiveError>);
  } finally { await rt.dispose(); }
};
const write = (records: RecordsShape, who: Session, base: number, over: Readonly<Record<string, unknown>> = {}, id = "test") => records.change(who, { type: "venture", id, base, value: business(over), reads: [] });

test("a rule sees the phase the business's own record holds, and sees the new one after a person moves it", () => inBusiness(({ records, founder, run }) => Effect.gen(function* () {
  yield* write(records, founder, 0);
  const before = yield* run(isPast);
  assert.deepEqual([before.outcome, before.asked], ["done", false]);
  assert.match(before.said, /not needed now .*the business is at discovery/);
  yield* write(records, founder, 1, { phase: "beachhead" });
  const now = yield* run(isPast);
  assert.deepEqual([now.outcome, now.asked], ["done", true]);
})));

test("a rule counts the functions the business's own record names", () => inBusiness(({ records, founder, run }) => Effect.gen(function* () {
  yield* write(records, founder, 0);
  const did = yield* run(twoFunctions);
  assert.deepEqual([did.outcome, did.asked], ["done", true]);
})));

test("a business with no record of its own is refused by name, and nothing is guessed", () => inBusiness(({ run }) => Effect.gen(function* () {
  const did = yield* run(isPast);
  assert.deepEqual([did.outcome, did.asked], ["waiting", false]);
  assert.match(did.said, /venture\.json/);
})));

test("a phase an assistant wrote waits for a person, and until then a rule sees the phase that stands", () => inBusiness(({ records, founder, run }) => Effect.gen(function* () {
  yield* write(records, founder, 0);
  const did = yield* write(records, yield* records.connect(THEIR_AI), 1, { phase: "beachhead" });
  assert.ok("waits" in did, "it waits");
  assert.match((yield* run(isPast)).said, /the business is at discovery/);
  yield* records.decide(founder, did.waits, true);
  assert.equal((yield* run(isPast)).asked, true, "and sees it after the yes");
})));

test("a business keeps one record of itself and none of another business", () => inBusiness(({ records, founder }) => Effect.gen(function* () {
  yield* write(records, founder, 0);
  for (const did of [write(records, founder, 0, { id: "another" }, "another"), write(records, founder, 0, {}, "another"), write(records, founder, 1, { id: "another" })]) {
    const got = yield* Effect.result(did);
    assert.ok(Result.isFailure(got) && got.failure._tag === "Refused" && got.failure.rule === "another-business", JSON.stringify(got));
  }
  assert.deepEqual((yield* records.list(founder, "venture")).map((k) => [k.id, k.n]), [["test", 1]]);
})));

const shipped: ReadonlyMap<string, CodeStep> = new Map([CAPABILITIES, CUSTOMER_SERVICE, IT, MARKETING, PRODUCTS, RISK, STRATEGY].flatMap((steps) => Object.values(steps)).map((s) => [s.step, s]));
const askedOf = (step: string, holds: Readonly<Record<string, readonly Rec[]>>) => {
  const rule = shipped.get(step);
  assert.ok(rule, `${step} is a rule a function ships`);
  const answer: Effect.Effect<unknown, NaiveError, "kernel/Files"> = rule.run({ dir: "/no-folder", workflow: "test/test", run: "r", step });
  return runPromise(onRecords((place) => Effect.succeed(holds[place] ?? []), "/no-folder", answer).pipe(Effect.result));
};
for (const step of ["define-core-and-unit-roles", "define-and-communicate-digital-transformation-strategy", "develop-it-visioning", "ask-channels", "ask-pipeline", "coordinate-function-risk", "follow-the-risk-process", "bundling-opportunities", "design-the-relationships-between-organizational-units"]) {
  test(`the shipped rule ${step} is answered once the business has its own record, and is refused without one`, async () => {
    const without = await askedOf(step, {}), withOne = await askedOf(step, { venture: [{ id: "test", value: business() }] });
    assert.ok(Result.isFailure(without) && without.failure._tag === "Refused" && /venture\.json/.test(without.failure.message));
    assert.ok(Result.isSuccess(withOne), JSON.stringify(withOne));
  });
}
