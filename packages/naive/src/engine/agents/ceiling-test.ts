/** A permission through the kernel's door: its ceiling is measured off the business's own nodes, whatever the write claims. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host } from "../../../../kernel/src/door/index.ts";
import type { Instant } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { registryFor } from "../kinds/index.ts";
import type { Measure } from "../kinds/permission.ts";
import { eventsOf, recordFrom, type Written } from "../kinds/record-events.ts";
import { libraryCeiling } from "./ceiling.ts";
import { derivedReach } from "./reach.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const ANA: By = { actor: "ana", entryclass: "act" }, IT: By = { actor: "it-agent", entryclass: "draft" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");
const MEASURE = await Effect.runPromise(libraryCeiling().pipe(Effect.provide(NodeFs)));

/** One business with an empty timeline, whose registry measures a permission with what Naive ships, or with nothing. */
const business = (measure: Measure | null) => Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor([], measure ? { measure } : {}), Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 100, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<ReturnType<typeof business>>>, measure: Measure | null = MEASURE): Promise<A> =>
  Effect.runPromise(body.pipe(Effect.provide(business(measure))) as Effect.Effect<A, unknown>);

let n = 0;
/** One write, and how it landed or why it was refused. */
const write = Effect.fnUntraced(function* (record: string, before: Fields | null, after: Fields, by: By = ANA, claims: Fields = {}, named: readonly string[] = []) {
  const w: Written = eventsOf(record, before, after, named);
  if ("refuse" in w) return `unwritten: ${w.refuse}`;
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = w.events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(Object.keys(claims).length ? { set: { ...e.change?.set, ...claims }, removed: e.change?.removed ?? [] } : e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "magnanimity", time: NOW, ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: w.events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: now.nodeSeq(e.node), override: null })),
    payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }),
  }).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));
});
const stands = Effect.fnUntraced(function* (role: string) {
  const world = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(world.broken, []);
  return recordFrom("permission", role, world.own);
});

const REACH = derivedReach("finance-agent")!, ONE = REACH[0]!;
const DRAFTED = { id: "finance-agent", role: "finance-agent", status: "drafted", writes: [ONE] }, ACTIVE = { ...DRAFTED, status: "active" };

test("a permission is drafted, activated, narrowed, asked wider, allowed, denied and replaced, and reads back", () => run(Effect.gen(function* () {
  const asks = { ...ACTIVE, status: "widening", widening: { decision: "widen-finance", why: "it closes the books" } }, wide = { ...ACTIVE, writes: REACH.slice(0, 2) };
  let now: Fields | null = null;
  for (const [to, named] of [[DRAFTED], [ACTIVE], [asks], [wide, "allow"], [ACTIVE], [{ ...asks }], [ACTIVE, "deny"], [{ ...ACTIVE, writes: [] }], [{ ...ACTIVE, writes: [], status: "superseded" }]] as [Fields, string?][]) {
    assert.equal(yield* write("permission", now, to, ANA, {}, named ? [named] : []), "moved", JSON.stringify(to));
    assert.deepEqual(yield* stands("finance-agent"), to);
    now = to;
  }
})));

test("a record wider than the role's own reach is never active, whatever the write claims of its ceiling", () => run(Effect.gen(function* () {
  const wide = { ...DRAFTED, writes: [ONE, "marketing/**"] };
  assert.equal(yield* write("permission", null, wide), "moved", "a draft grants nothing");
  const claims = { wider: [], beyond: [], unknown: false };
  for (const c of [{}, claims]) assert.match(yield* write("permission", wide, { ...wide, status: "active" }, ANA, c), /^guard: marketing\/\*\* is outside the reach the role derives/);
  assert.match(yield* write("permission", null, { ...ACTIVE, id: "nobody", role: "nobody" }), /^guard: nobody is not a role anything is deployed as/);
  assert.deepEqual(yield* stands("finance-agent"), wide);
})));

test("a business's own role is measured by its own record, and a retired one by nothing", () => run(Effect.gen(function* () {
  const role = { id: "bookkeeper", status: "durable", kind: "agent", merged_from: ["finance-agent"] }, books = { ...ACTIVE, id: "bookkeeper", role: "bookkeeper" };
  assert.match(yield* write("permission", null, books), /^guard: bookkeeper is not a role/);
  assert.equal(yield* write("role", null, role), "moved");
  assert.equal(yield* write("permission", null, books), "moved");
})));

test("a decision class is held only while the delegation grants it, on the day the door judges", () => run(Effect.gen(function* () {
  const asks = { ...ACTIVE, grants: [{ class: "spend" }] }, delegation = (expires: string | null) => ({ root: "ana", one_way_doors: [], grants: [{ id: "g1", from: "ana", to: "finance-agent", classes: ["spend"], scope: "venture", expires }] });
  assert.match(yield* write("permission", null, asks), /^guard: .*spend/);
  assert.equal(yield* write("delegation", null, delegation("2026-12-01")), "moved");
  assert.match(yield* write("permission", null, asks), /^guard: .*spend/);
  assert.equal(yield* write("delegation", delegation("2026-12-01"), delegation(null)), "moved");
  assert.equal(yield* write("permission", null, asks), "moved");
})));

test("a tool is one of the business's connections, of a cluster the role's own tools name", () => run(Effect.gen(function* () {
  const asks = (id: string) => ({ ...ACTIVE, tooling: { connections: [id] } });
  assert.match(yield* write("permission", null, asks("bank")), /^guard: .*bank/);
  yield* write("connection", null, { id: "cms", cluster: "content-management", status: "declared" });
  assert.match(yield* write("permission", null, asks("cms")), /^guard: .*content-management/);
})));

test("an active record never widens in place, and an agent's narrower one waits for a person", () => run(Effect.gen(function* () {
  const held = { ...ACTIVE, decision_rights: [{ class: "spend", level: "recommend-approve", approver: "ana" }], tooling: { connections: [] } };
  assert.equal(yield* write("permission", null, held), "moved");
  const { tooling: _tools, ...everyTool } = held, { decision_rights: _rights, ...everyRight } = held;
  for (const wider of [{ ...held, writes: REACH.slice(0, 2) }, { ...held, decision_rights: [{ class: "spend", level: "decide" }] }, { ...held, tooling: { connections: ["bank"] } }, everyTool, everyRight])
    for (const by of [ANA, IT]) assert.match(yield* write("permission", held, wider, by), /^never-widens/, JSON.stringify(wider));
  const narrower = { ...held, decision_rights: [{ class: "spend", level: "escalate" }] }, asks = { ...held, status: "widening", widening: { decision: "widen-finance", why: "more" } };
  assert.deepEqual([yield* write("permission", held, narrower, IT), yield* write("permission", held, asks, IT)], ["held", "held"]);
  assert.deepEqual(yield* stands("finance-agent"), held);
  assert.equal(yield* write("permission", held, narrower), "moved");
})));

test("a business whose registry was handed no measure drafts permissions and activates none", () => run(Effect.gen(function* () {
  assert.equal(yield* write("permission", null, DRAFTED), "moved");
  assert.match(yield* write("permission", DRAFTED, ACTIVE), /^guard: the ceiling this record sits under could not be read/);
}), null));
