/** What an agent may do at the kernel's door on a founder's word given before: the finance agent keeps the spend register, and nothing more. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host } from "../../../../kernel/src/door/index.ts";
import type { NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, type Part } from "../../../../kernel/src/reads/index.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { shipped } from "../library.ts";
import { registryFor } from "./index.ts";
import { eventsOf, type WriteEvent } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const ANA: By = { actor: "ana", entryclass: "act" }, FINANCE: By = { actor: "finance-agent", entryclass: "draft" }, PRODUCTS: By = { actor: "products-agent", entryclass: "draft" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");

const business = Layer.mergeAll(memoryTimeline(), TestClock.layer(), Layer.unwrap(Effect.map(shipped(), (library) => registryFor([], library))).pipe(Layer.provide(NodeFs)),
  Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<typeof business>>): Promise<A> =>
  Effect.runPromise(body.pipe(Effect.provide(business)) as Effect.Effect<A, unknown>);

let n = 0;
const send = Effect.fnUntraced(function* (events: readonly WriteEvent[], by: By, seen?: number) {
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "magnanimity", time: NOW, ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: seen ?? now.nodeSeq(e.node), override: null })),
    payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }),
  }).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)), Effect.catchTag("SubjectMoved", (e) => Effect.succeed(`moved since: ${e.node}`)));
});
const write = (record: string, before: Fields | null, after: Fields, by: By = ANA, seen?: number) => {
  const w = eventsOf(record, before, after);
  return "refuse" in w ? Effect.succeed(`unwritten: ${w.refuse}`) : send(w.events, by, seen);
};
/** The right the last line says it moved under. */
const under = Effect.gen(function* () {
  const last = (yield* (yield* Timeline).read(0)).at(-1)!.outcome;
  return last._tag === "moved" ? last.events.map((e) => e.right ?? null) : last._tag;
});

const HOSTING = { id: "hosting", vendor: "Cloudflare", purpose: "Runs the product", amount: 5, currency: "USD", cadence: "monthly", account: "card", function: "information-technology", status: "active" };
const ASKED = { ...HOSTING, status: "cancel-requested" };
/** The founder's own record of who decides what. */
const rights = (level: string, owner = "finance-agent", id = "spend-register-upkeep") => ({ register: "decision-rights", classes: [{ id, owner, level }] });

test("the finance agent keeps the spend register itself, and the line says on whose word", () => run(Effect.gen(function* () {
  assert.equal(yield* write("spend-register", null, HOSTING, FINANCE), "moved");
  assert.deepEqual(yield* under, ["spend-register-upkeep"]);
  assert.equal(yield* write("spend-register", HOSTING, ASKED, FINANCE), "moved");
  assert.equal(yield* write("spend-register", ASKED, { ...ASKED, status: "cancelled" }, FINANCE), "held", "ending what the business pays for is a person's");
})));

test("another agent's write waits for a person", () => run(Effect.gen(function* () {
  assert.equal(yield* write("spend-register", null, HOSTING, PRODUCTS), "held");
})));

test("a founder who takes the right back is asked again from then on", () => run(Effect.gen(function* () {
  assert.equal(yield* write("decision-rights", null, rights("recommend-approve")), "moved");
  assert.equal(yield* write("spend-register", null, HOSTING, FINANCE), "held");
})));

test("a founder gives the right to another role, and the first one loses it", () => run(Effect.gen(function* () {
  assert.equal(yield* write("decision-rights", null, rights("decide", "products-agent")), "moved");
  assert.equal(yield* write("spend-register", null, HOSTING, FINANCE), "held");
  assert.equal(yield* write("spend-register", null, HOSTING, PRODUCTS), "moved");
})));

test("an agent gives itself no right: its write of the rights waits, and changes nothing meanwhile", () => run(Effect.gen(function* () {
  assert.equal(yield* write("decision-rights", null, rights("decide", "products-agent"), PRODUCTS), "held");
  assert.equal(yield* write("spend-register", null, HOSTING, PRODUCTS), "held");
})));

test("what a person approved stays theirs to change, the register's keeper included", () => run(Effect.gen(function* () {
  yield* write("spend-register", null, HOSTING);
  assert.equal(yield* write("spend-register", HOSTING, { ...HOSTING, amount: 500 }, FINANCE), "held");
  assert.equal(yield* write("spend-register", HOSTING, { ...ASKED, amount: 500 }, FINANCE), "held");
})));

test("an agent decides on what it read: a record that changed since goes back to it", () => run(Effect.gen(function* () {
  yield* write("spend-register", null, HOSTING);
  yield* write("spend-register", HOSTING, { ...HOSTING, amount: 9 });
  assert.equal(yield* write("spend-register", HOSTING, ASKED, FINANCE, 1), "moved since: spend-register/hosting");
})));
