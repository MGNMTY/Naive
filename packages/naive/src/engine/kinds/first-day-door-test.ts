// A founder's first day on the shared kernel, on Naive's own shipped kinds and by the kernel's one way in: from an
// empty model to a program run, a bet settled, a page published, and the same day read again after a restart.
//
//   node packages/naive/src/engine/kinds/first-day-door-test.ts
//
// Simulated: the keys, the clock, the words the agents write, and the runner's reports. The door, the timeline on
// disk, the kinds, what a program waits for and who may do what are the real ones.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { Context, Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { app, folder, sign, start, type Ask, type Envelope, type Running, type Signer, type View } from "../../../../kernel/src/index.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { naiveOver } from "./index.ts";
import { eventsOf, pinsOf, recordFrom } from "./record-events.ts";
import { shipped } from "../library.ts";

type Fields = Readonly<Record<string, unknown>>;
const names = { ana: "act", "strategy-agent": "draft", "products-agent": "draft", "finance-agent": "draft", "marketing-and-sales-agent": "draft", runner: "observation" } as const;
type Who = keyof typeof names;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
const signer = (actor: Who): Signer => ({ actor, as: names[actor], key: pairs.get(actor)!.privateKey });
const modelFolder = mkdtempSync(join(tmpdir(), "first-day-")), keyFolder = mkdtempSync(join(tmpdir(), "first-day-keys-"));

const library = await Effect.runPromise(shipped().pipe(Effect.provide(NodeFs)) as Effect.Effect<Effect.Success<ReturnType<typeof shipped>>, unknown>);
const naive = app({ products: [naiveOver(library)] });
const host = folder({ source: "steadfast", signers: Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })), dir: modelFolder, keys: keyFolder });
/** The business as it runs. */
class Business extends Context.Service<Business, Running>()("first-day/Business") {}
const look = () => Business.use((b) => b.look()), act = (e: Envelope) => Business.use((b) => b.act(e));
/** One process over its folder. A second one is the same business after a restart. The clock is set before it starts, or it would live through every day since 1970. */
const inProcess = <A, E>(hour: number, body: Effect.Effect<A, E, Business>) => Effect.runPromise(Effect.andThen(at(hour), start(naive, host)).pipe(
  Effect.flatMap((b) => Effect.provideService(body, Business, b)), Effect.scoped, Effect.provide(TestClock.layer())));

const at = (hour: number) => TestClock.setTime(Date.parse("2026-12-23T00:00:00.000Z") + hour * 3_600_000);
const said = (e: { readonly _tag: string; readonly message?: string }) => `${e._tag}: ${e.message ?? ""}`;
const send = Effect.fnUntraced(function* (who: Who, events: readonly Ask[], accepts?: number) {
  const now = yield* look();
  const envelope = yield* sign(signer(who), { source: "steadfast", events: events.map((e) => ({ ...e, seen: now.node(e.node)?.seen ?? 0 })), ...(accepts === undefined ? {} : { accepts }) });
  return yield* act(envelope).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catch((e) => Effect.succeed(said(e))));
});
const must = Effect.fnUntraced(function* (what: string, got: Effect.Effect<string, unknown, Effect.Services<ReturnType<typeof send>>>, want: string | RegExp = "moved") {
  const answer = yield* got;
  console.log(`${typeof want === "string" && answer === want ? "ok  " : typeof want !== "string" && want.test(answer) ? "ok  " : "STOP"} ${what}\n       -> ${answer.slice(0, 260)}`);
  if (typeof want === "string") assert.equal(answer, want, what); else assert.match(answer, want, what);
});
/** One write of a record, from what the model says it is now. */
const write = Effect.fnUntraced(function* (who: Who, record: string, id: string, after: Fields) {
  const w = eventsOf(record, recordFrom(record, id, (yield* look()).own), after);
  return "refuse" in w ? `not written: ${w.refuse}` : yield* send(who, w.events.map((e) => ({ node: e.node, event: e.event, ...e.change })));
});
const fire = (who: Who, node: string, event: string, set: Fields = {}) => send(who, [{ node, event, set }]);
/** Ana reads the one draft that waits and signs just what it asks. */
const accepts = Effect.gen(function* () {
  const { waiting: [draft, ...more] } = yield* look();
  assert.ok(draft?.asks && !draft.stale && more.length === 0, "one draft waits, and it is fresh");
  return yield* send("ana", draft.asks, draft.seq);
});
const example = (path: string): Fields => JSON.parse(readFileSync(new URL(`../../records/examples/coaching/ventures/steadfast/strategy/${path}`, import.meta.url), "utf8")) as Fields;
const without = (o: Fields, ...keys: readonly string[]): Fields => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const now = (v: View, record: string, id: string) => recordFrom(record, id, v.own);

const ICP = { id: "travel-parents", name: "Parents of competitive athletes" };
const GOAL = { id: "ten", title: "Ten paying families" };
const MEETING = { id: "first", title: "Strategy", goal: "Agree the strategy", workflow: "strategy/1.1.1", agenda: [], status: "closed", outcome: { reached: "yes", summary: "Agreed" } };
const PRODUCTS = "products/2.1.1", RUN = "workflow-run/r1", LOOP = "reasoning-loop/a";
const HOSTING = { id: "hosting", vendor: "Cloudflare", purpose: "Runs the product", amount: 5, currency: "USD", cadence: "monthly", account: "card", function: "information-technology", status: "active" };

const CUSTOMER = { id: "customer-type", slot: { anatomy: "business-model" }, origin: { kind: "original" }, value: "Parents of competitive athletes" };
const PRICE = { id: "price", status: "active", title: "One plan, 150 dollars" }, PAGE = "site-copy#reading-copy";
const COPY = { id: "site-copy-reading-copy", kind: "site", title: "Site copy", document_kind: "site-copy", format: "md", built_at: "2026-12-23T12:00:00.000Z", output: { path: "artifacts/site-copy.md", sha256: "a".repeat(64) } };

const day = Effect.gen(function* () {
  yield* at(8);
  yield* must("the Products function's program will not start on nothing", fire("products-agent", RUN, "start", { workflow: PRODUCTS }), /waits for 4 things/);
  yield* must("the strategy agent drafts who the customer is", write("strategy-agent", "icp", ICP.id, ICP), "held");
  yield* must("ana reads the draft and signs it", accepts);
  yield* must("ana states the problem", write("ana", "validation-problem", "problem", { statement: "Coaching between practices is out of reach for most families" }));
  yield* must("the strategy agent proposes a goal", write("strategy-agent", "goal", "ten", { ...GOAL, status: "proposed" }));
  yield* must("ana makes it the goal", write("ana", "goal", "ten", { ...GOAL, status: "active" }));
  yield* must("ana closes the strategy meeting", write("ana", "meeting", "first", MEETING));
  yield* must("now the program starts, by its own agent", fire("products-agent", RUN, "start", { workflow: PRODUCTS, version: "v1" }));

  yield* at(9);
  yield* must("the runner begins a loop on a step", fire("runner", LOOP, "begin", { run: "r1", step: "find-needs", budget: 2 }));
  yield* must("the step is not done while its loop runs", fire("runner", RUN, "step-done", { step: "find-needs", version: "v1" }), /^Refused/);
  yield* must("the loop's answer passes", fire("runner", LOOP, "answer", { valid: true }));
  yield* must("the step is done", fire("runner", RUN, "step-done", { step: "find-needs", version: "v1" }));
  yield* must("a step needs ana", fire("runner", RUN, "await-person", { step: "agree-needs", version: "v1" }));
  yield* must("an agent does not answer for her", fire("products-agent", RUN, "answer", { step: "agree-needs", version: "v1" }), /^Refused: only a person answers/);
  yield* must("ana answers", fire("ana", RUN, "answer", { step: "agree-needs", version: "v1" }));
  yield* must("the program finishes", fire("runner", RUN, "finish", { steps: ["find-needs", "agree-needs"], version: "v1" }));

  yield* at(10);
  const judged = example("pre-registration/paid-demand.json"), supported = example("bets/parents-pay-150.json"), by = { registered_by: "ana" };
  const plan = { ...without(judged, "results", "verdict", "deviations"), ...by, status: "registered" };
  const bet = { ...without(supported, "resolution", "evidence", "status_by", "status_at"), ...by, status: "registered", confidence: (supported["confidence"] as unknown[]).slice(0, 1) };
  yield* must("the strategy agent proposes a bet", write("strategy-agent", "bet", "parents-pay-150", { ...without(bet, "registered_at", "registered_by", "confidence"), status: "proposed" }), "held");
  yield* must("ana takes it as her own proposal", accepts);
  yield* must("no plan is fixed for a bet nobody registered", write("ana", "pre-registration", "paid-demand", plan), /^Refused/);
  yield* must("ana registers it", write("ana", "bet", "parents-pay-150", bet));
  yield* must("and what would count as proof", write("ana", "pre-registration", "paid-demand", plan));
  yield* must("she cannot lower the bar afterwards", write("ana", "pre-registration", "paid-demand", { ...plan, measures: [] }), /^Refused/);
  yield* must("the plan is judged on what was seen", write("ana", "pre-registration", "paid-demand", { ...judged, ...by }));
  yield* must("the bet is resolved", write("ana", "bet", "parents-pay-150", { ...supported, ...by }));

  yield* at(11);
  yield* must("the finance agent keeps the spend register itself", write("finance-agent", "spend-register", "hosting", HOSTING));
  yield* must("the products agent may not", write("products-agent", "spend-register", "hosting", { ...HOSTING, status: "cancel-requested" }), "held");
  yield* must("ana says no", Effect.gen(function* () {
    const [draft] = (yield* look()).waiting;
    return yield* act(yield* sign(signer("ana"), { source: "steadfast", declines: draft!.seq })).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catch((e) => Effect.succeed(said(e))));
  }), "refused");
  yield* must("the strategy agent drafts whom the business is for", write("strategy-agent", "target-architecture", "business", { level: "business", parts: [CUSTOMER] }), /^(held|moved)$/);
  if ((yield* look()).waiting.length) yield* must("ana takes the draft in", accepts);
  yield* must("ana accepts that part in her own name", write("ana", "target-architecture", "business", { level: "business", parts: [{ ...CUSTOMER, accepted_by: "ana", accepted_at: "2026-12-23T11:00:00.000Z" }] }));

  yield* at(12);
  yield* must("ana settles the price", write("ana", "architecture-principle", "price", PRICE));
  const copy = { ...COPY, built_from: [{ record: "architecture-principle/price.json", nodes: pinsOf("architecture-principle", "price", (yield* look()).own) }] };
  yield* must("the marketing agent drafts the page's words from it", write("marketing-and-sales-agent", "artifact", PAGE, copy));
  yield* must("ana approves the words", write("ana", "artifact", PAGE, { ...copy, approved_by: "ana" }));
  yield* must("the price changes", write("ana", "architecture-principle", "price", { ...PRICE, title: "One plan, 160 dollars" }));
  const words = (yield* look()).nodes("document")[0]!;
  assert.deepEqual([words.s, words.causes.map((c) => c.kind)], ["approved", ["stale"]], "the approved words say they are out of date");
  console.log(`ok   the approved words now say they are out of date\n       -> ${words.standing}, ${words.causes.map((c) => `${c.kind}, from ${c.roots.join()}`).join()}`);
});

test("a founder's first day, from an empty model to an approved page, reads the same after a restart", { timeout: 60_000 }, async (t) => {
  t.after(() => { for (const f of [modelFolder, keyFolder]) rmSync(f, { recursive: true, force: true }); });
  const all = Effect.map(look(), (v) => ({ seq: v.seq, waiting: v.waiting, nodes: [...v.own.keys()].map((id) => v.node(id)) }));
  const before = await inProcess(8, Effect.andThen(day, all));
  const after = await inProcess(12, all);
  assert.deepEqual(after, before);
  console.log(`ok   after a restart the day reads the same: ${after.seq} lines, ${after.nodes.length} nodes, ${after.waiting.length} drafts waiting`);
});
