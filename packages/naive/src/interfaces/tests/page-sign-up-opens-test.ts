// What must be true on Postgres before anyone may sign up on Naive's page (../page/sign-up.ts). The router refuses each write
// below for a business kept in a folder. A business that has just signed up is kept on Postgres, where the router is not asked,
// so the database has to refuse the same. While one of these fails, sign-up may not open.
//   node packages/naive/src/interfaces/tests/page-sign-up-opens-test.ts
// A real local Postgres. Every business, person and record is a test one. Each case first asks the router's own rule, so a case
// that no longer says what the router says fails too.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import "../../engine/agents/workers.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { betWriteRefusal } from "../../engine/bets.ts";
import { goalSettles, goalWriteRefusal } from "../../engine/goals.ts";
import { permissionAdmission, WITHIN } from "../../engine/kinds/permission.ts";
import { signingKeyAdmission } from "../../engine/kinds/signing-key.ts";
import { preRegistrationRefusal } from "../../engine/pre-registration.ts";
import { timeBoxSpan } from "../../engine/time-box-span.ts";
import { admitWrite } from "../../platform/graph/admit.ts";
import { handoffWriteRefusal } from "../../router/handoff-claim.ts";
import { beginBusiness, makeBegin } from "../../store/postgres/begin.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { makeTables } from "../../store/postgres/tables.ts";

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeBegin), Effect.provide(NodeFs)));
const link = (role: string) => PgClient.layer({ url: Redacted.make(pg.url(role, db)), maxConnections: 2 });
const begins = ManagedRuntime.make(link("naive_begin")), app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(link("naive_app"))));
after(async () => { await begins.dispose(); await app.dispose(); pg.stop(); });
await begins.runPromise(beginBusiness({ business: { id: "new", name: "Test business" }, founder: { id: "founder", name: "Test founder", key: "founder", aiKey: "ai" }, departments: ["strategy", "products", "marketing-and-sales"] }));

type Who = "founder" | "ai";
const inForce = (type: string, id: string): Promise<Value | null> => app.runPromise(Effect.gen(function* () { const r = yield* Records; return (yield* r.list(yield* r.connect("founder"), type)).find((x) => x.id === id)?.value ?? null; }));
/** Writes one record whole. What came of it: `saved`, `waits` for the founder, or the reason it was refused. A record of the wrong shape proves nothing, so it fails the case. */
const write = (who: Who, type: string, value: Value): Promise<string> => app.runPromise(Effect.gen(function* () {
  const r = yield* Records, me = yield* r.connect(who), id = String(value["id"]);
  const base = (yield* r.list(me, type)).find((x) => x.id === id)?.n ?? 0;
  return yield* r.change(me, { type, id, base, value, reads: [] }).pipe(Effect.map((c): string => "saved" in c ? "saved" : "waits"), Effect.catchTag("Refused", (e) => Effect.succeed(`refused: ${e.message}`)));
}));
/** The founder writes it and it is in force: the start of a case. */
const given = async (type: string, value: Value): Promise<Value> => { assert.equal(await write("founder", type, value), "saved", `the case cannot start: ${String(value["id"])}`); return value; };
/** The router refuses it (`why`), and on Postgres what was in force stays as it was. */
const stays = async (who: Who, type: string, value: Value, why: string | null) => {
  assert.ok(why, "the router no longer refuses this, so the case is out of date");
  const id = String(value["id"]), before = await inForce(type, id), said = await write(who, type, value);
  assert.deepEqual(await inForce(type, id), before, `it was ${said}, and the router refuses it: ${why}`);
};

const AT = "2026-01-02T09:00:00Z", BY = "founder";
const plan = (id: string, more: Value = {}): Value => ({ id, status: "registered", thesis: { statement: "Test thesis", falsified_if: "Nobody pays" }, assumptions: [{ id: "a", statement: "Test assumption", criticality: "high", uncertainty: "high" }],
  method: { who: "Test people", recruitment: "A test list", asked_or_observed: "Whether they pay" }, measures: [{ id: "paid", statement: "How many pay", threshold: { operator: ">=", value: 5 }, judged_by: "2026-02-01" }],
  exclusions: [{ statement: "Compliments" }], on_pass: { action: "persevere", what: "Go on" }, on_fail: { action: "stop", what: "Stop" }, registered_at: AT, registered_by: BY, ...more });
const result = (observed: number): Value => ({ measure: "paid", observed, verdict: observed >= 5 ? "pass" : "fail", at: AT, by: BY });
const bet = (id: string, more: Value = {}): Value => ({ id, kind: "forecast", statement: "Five test people pay", owner: BY, falsified_by: "Fewer than five pay by February",
  claim: { population: "Test people", measure: "How many pay", comparator: ">=", threshold: { value: 5, set_by: BY }, resolves_by: "2026-02-01", source: "The test list" }, confidence: [{ p: 0.5, set_by: BY, at: AT, data_seen: "before-data-exists" }], ...more });
const registered = { status: "registered", registered_at: AT, registered_by: BY, status_by: BY, status_at: AT };
const handoff = (id: string, more: Value = {}): Value => ({ id, title: "Test work", venture: "new", role: "builder", brief: "brief.md", decision_classes: ["test"], done_criteria: [{ id: "c", kind: "review", check: "Is it right?" }], status: "ready", attempts: 0, max_attempts: 3, run_cap: "2h", requested_by: "lead", ...more });
const goal = (id: string, more: Value = {}): Value => ({ id, statement: "Test goal", kind: "venture", status: "active", status_by: BY, status_at: AT, ...more });

const planRule = (stored: Value | null, input: Value) => preRegistrationRefusal({ stored, input } as Parameters<typeof preRegistrationRefusal>[0]);
const betRule = (stored: Value | null, input: Value, person: boolean, frozenBy: string[] = []) => betWriteRefusal({ stored, input, person, frozenBy } as Parameters<typeof betWriteRefusal>[0]);
const handoffRule = (stored: Value | null, input: Value) => handoffWriteRefusal({ stored, input, person: false, actorId: "builder", who: "ai" } as unknown as Parameters<typeof handoffWriteRefusal>[0]);
const goalRule = (stored: Value, input: Value, person: boolean) => goalWriteRefusal({ stored, input, person } as Parameters<typeof goalWriteRefusal>[0]) ?? (!person && goalSettles(stored as never, input as never) ? "only a person settles a goal" : null);
/** What the door of a worker or a signing key says to the founder's own write, or null when it lets it by. */
const doorRule = (type: string, stored: Value, input: Value): string | null => { const said = admitWrite(type, stored, input, { actor: "person", acting: false, id: BY }); return !said || said.then === "pass" ? null : said.why; };

describe("before sign-up opens, a test's plan", () => {
  test("is not made with results while it is a draft", async () => { const p = plan("early", { status: "draft", results: [result(9)] }); await stays("founder", "pre-registration", p, planRule(null, p)); });
  test("is not made with its results already in it", async () => { const p = plan("made-up", { results: [result(9)] }); await stays("founder", "pre-registration", p, planRule(null, p)); });
  test("gets no results before it is registered", async () => {
    const was = await given("pre-registration", plan("later", { status: "draft" })), p = { ...was, results: [result(9)] };
    await stays("founder", "pre-registration", p, planRule(was, p));
  });
  test("keeps what it promised once it is registered", async () => {
    const was = await given("pre-registration", plan("fixed")), p = { ...was, thesis: { statement: "An easier test thesis", falsified_if: "Nobody answers" } };
    await stays("founder", "pre-registration", p, planRule(was, p));
  });
  test("keeps what was observed", async () => {
    await given("pre-registration", plan("seen")); const was = await given("pre-registration", plan("seen", { results: [result(2)] })), p = { ...was, results: [result(9)] };
    await stays("founder", "pre-registration", p, planRule(was, p));
  });
  test("gets no verdict before anything was observed", async () => {
    const was = await given("pre-registration", plan("unseen")), p = { ...was, status: "judged", verdict: { outcome: "pass", action_taken: "persevere", at: AT, by: BY } };
    await stays("founder", "pre-registration", p, planRule(was, p));
  });
});

describe("before sign-up opens, a bet", () => {
  const proposed = (id: string) => given("bet", bet(id, { status: "proposed" }));
  const placed = async (id: string) => { await proposed(id); return given("bet", bet(id, registered)); };
  test("is not registered with a line nobody chose", async () => {
    const was = await proposed("nobodys"), b = bet("nobodys", { ...registered, claim: { ...was["claim"] as Value, threshold: { value: 5 } } });
    await stays("founder", "bet", b, betRule(was, b, true));
  });
  test("keeps its claim once it is registered", async () => { const was = await placed("claimed"), b = { ...was, statement: "One test person pays" }; await stays("founder", "bet", b, betRule(was, b, true)); });
  test("keeps its claim once a registered test is about it", async () => {
    const was = await proposed("tested"); await given("pre-registration", plan("about-it", { tests: ["tested"] }));
    const b = { ...was, statement: "One test person pays" }; await stays("founder", "bet", b, betRule(was, b, true, ["about-it"]));
  });
  test("keeps the odds that were put on it", async () => {
    const was = await placed("odds-kept"), b = { ...was, confidence: [{ p: 0.99, set_by: BY, at: AT, data_seen: "before-data-exists" }] };
    await stays("founder", "bet", b, betRule(was, b, true));
  });
  test("keeps how it came out", async () => {
    await placed("came-out"); const was = await given("bet", bet("came-out", { ...registered, status: "refuted", resolution: { outcome: "did-not-happen", at: AT, by: BY } })), b = { ...was, resolution: { outcome: "happened", at: AT, by: BY } };
    await stays("founder", "bet", b, betRule(was, b, true));
  });
  test("gets no odds from an AI", async () => {
    const was = await proposed("odds"), b = { ...was, confidence: [...was["confidence"] as Value[], { p: 0.9, set_by: BY, at: AT, data_seen: "before-data-exists" }] };
    await stays("ai", "bet", b, betRule(was, b, false));
  });
  test("is not settled by an AI", async () => {
    const was = await placed("outcome"), b = { ...was, status: "supported", resolution: { outcome: "happened", at: AT, by: BY } };
    await stays("ai", "bet", b, betRule(was, b, false));
  });
});

describe("before sign-up opens, a hand-off", () => {
  test("is not made already claimed", async () => { const h = handoff("born", { status: "in-progress", claimed_by: "ai", requested_by: "builder" }); await stays("ai", "handoff", h, handoffRule(null, h)); });
  test("is claimed by nothing but its claim action", async () => { const was = await given("handoff", handoff("open")), h = { ...was, status: "in-progress", claimed_by: "ai" }; await stays("ai", "handoff", h, handoffRule(was, h)); });
  test("is not accepted by whoever did the work", async () => {
    const was = await given("handoff", handoff("done", { status: "done", claimed_by: "ai" })), h = { ...was, verification: { by: "lead", at: AT, outcome: "accepted" } };
    await stays("ai", "handoff", h, handoffRule(was, h));
  });
  test("keeps who asked for it", async () => { const was = await given("handoff", handoff("asked")), h = { ...was, requested_by: "builder" }; await stays("ai", "handoff", h, handoffRule(was, h)); });
});

describe("before sign-up opens, a goal", () => {
  const adopted = async (id: string) => { await given("goal", goal(id, { status: "proposed" })); return given("goal", goal(id)); };
  test("keeps the words a person adopted, from an AI", async () => { const was = await adopted("words"), g = { ...was, statement: "An easier test goal" }; await stays("ai", "goal", g, goalRule(was, g, false)); });
  test("is not settled by an AI", async () => { const was = await adopted("settled"), g = { ...was, status: "met", result: { note: "Test result" } }; await stays("ai", "goal", g, goalRule(was, g, false)); });
  test("moves only along its own steps, for the founder too", async () => {
    await adopted("dropped"); const was = await given("goal", goal("dropped", { status: "dropped" })), g = { ...was, status: "met", result: { note: "Test result" } };
    await stays("founder", "goal", g, goalRule(was, g, true));
  });
});

describe("before sign-up opens, a sprint or a campaign", () => {
  test("ends after it starts", async () => {
    const b: Value = { id: "backwards", kind: "sprint", title: "Test sprint", goal: "Test goal", starts: AT, ends: "2026-01-01T09:00:00Z", status: "active", functions: ["strategy"] };
    await stays("founder", "time-box", b, timeBoxSpan(b["starts"], b["ends"]));
  });
});

describe("before sign-up opens, what lets others act", () => {
  test("a worker's reach never widens", async () => {
    const asked: Value = { id: "builder-worker-1", role: "builder", mode: "durable", level: 3, sponsor: BY, writes: ["strategy/goals/*"], started_at: AT, status: "proposed", deployed_by: BY };
    await given("worker", asked); const was = await given("worker", { ...asked, status: "active", activated_by: BY, activated_at: AT }), w = { ...was, writes: ["**"] };
    await stays("founder", "worker", w, doorRule("worker", was, w));
  });
  test("a signing key is never handed to somebody else", async () => {
    const was = await given("signing-key", { id: "key-0123456789abcdef", holder: { kind: "person", id: BY }, alg: "ed25519", public_key: "test", status: "proposed", proposed_at: AT }), k = { ...was, holder: { kind: "person", id: "somebody" } };
    await stays("founder", "signing-key", k, doorRule("signing-key", was, k));
  });
  test("a business's first signing key is not active until somebody signs with it", async () => {
    const was = await given("signing-key", { id: "key-00000000000000aa", holder: { kind: "person", id: BY }, alg: "ed25519", public_key: "test", status: "proposed", proposed_at: AT }), k = { ...was, status: "active", activated: { person: BY, by: "bootstrap", at: AT } };
    const said = signingKeyAdmission(was, k, { kind: "person", id: BY, verified: false }, { identity: { business: "new", keys: [], people: [BY], roots: [BY] }, signed: null });
    await stays("founder", "signing-key", k, said.then === "pass" ? null : said.why);
  });
  test("what a role may write is not made active when its limit cannot be read, as it cannot on Postgres", async () => {
    const was = await given("permission", { id: "builder", role: "builder", status: "drafted", writes: ["strategy/goals/*"] }), p = { ...was, status: "active", activated_by: BY, activated_at: AT };
    const said = permissionAdmission(was, p, { kind: "person", id: BY, verified: false }, { ...WITHIN, unknown: true });
    await stays("founder", "permission", p, said.then === "pass" ? null : said.why);
  });
});
