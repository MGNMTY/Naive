/** Naive's records through the kernel's door: a write becomes signed events, and the record reads back off its nodes. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host, type Answer } from "../../../../kernel/src/door/index.ts";
import type { Instant, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part, type World } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { globRegExp, readDataModel, ROOT, venturePaths } from "../../records/index.ts";
import { BLOCKS } from "./blocks.ts";
import { registryFor } from "./index.ts";
import { pathBetween, type ResolvedBlock } from "./record-kind.ts";
import { eventsOf, recordFrom, WRITTEN_AS_EVENTS, type Written } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
const host = generateKeyPairSync("ed25519");
/** One business with an empty timeline. Every signature is good here: who may prove what is the door's own test. */
const business = () => Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor(), Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 100, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, open: (p) => Effect.sync(() => JSON.parse(p)), ship: () => Effect.void }));

let n = 0;
const send = Effect.fnUntraced(function* (written: Written, by: { readonly actor: string; readonly entryclass: Envelope["entryclass"] } = { actor: "ada", entryclass: "act" }) {
  if ("refuse" in written) return assert.fail(written.refuse);
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = written.events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "magnanimity", time: "2026-12-23T12:00:00.000Z", ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: written.events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: now.nodeSeq(e.node), override: null })),
    payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }),
  });
});
const read = Effect.gen(function* () {
  const world: World = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, "2026-12-23T12:00:00.000Z" as Instant);
  assert.deepEqual(world.broken, []);
  return world;
});
type All = Layer.Success<ReturnType<typeof business>>;
const run = <A,>(body: Effect.Effect<A, unknown, All>): Promise<A> => Effect.runPromise(body.pipe(Effect.provide(business())) as Effect.Effect<A, unknown>);

/** Every example record Naive ships whose type has a lifecycle. */
const EXAMPLES = (() => {
  const files = globSync("**/*.json", { cwd: ROOT, exclude: (f) => ["node_modules", "dist", ".git", "tools"].includes(typeof f === "string" ? f : (f as { name: string }).name) });
  return readDataModel().records.filter((r) => WRITTEN_AS_EVENTS.has(r.id)).flatMap((r) => {
    const at = (r.paths ?? []).map(globRegExp);
    return files.filter((f) => at.some((g) => g.test(f))).map((file) => ({ record: r.id, file, body: JSON.parse(readFileSync(join(ROOT, file), "utf8")) as Fields }));
  });
})();

test("every example record goes through the door and reads back as it was written", async () => {
  const bad: string[] = [];
  for (const { record, file, body } of EXAMPLES) {
    try {
      await run(Effect.gen(function* () {
        const w = eventsOf(record, null, body);
        const a: Answer = yield* send(w);
        assert.equal(a.outcome._tag, "moved");
        assert.deepEqual(recordFrom(record, body["id"] as string, (yield* read).own), { status: BLOCKS.find((b) => b.kind === record)?.fallback, ...body });
      }));
    } catch (e) { bad.push(`${file}: ${(e as Error).message?.slice(0, 200)} ${JSON.stringify(e).slice(0, 200)}`); }
  }
  assert.deepEqual(bad, []);
});

/** The states a record type's own events reach with no system: the ones a person may write a record down in. */
const byHand = (b: ResolvedBlock, s: string) => pathBetween(b, "absent", s)!.every((e) => typeof b.events[e]!.by === "string");
const OWN = BLOCKS.filter((b) => b.list === null);
/** The refusal of a write, or how it landed. */
const outcome = (w: Written, by?: Parameters<typeof send>[1]) => send(w, by).pipe(Effect.map((a) => a.outcome._tag), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));

test("a record of every type is first written in each of its states, but one a system reports", async () => {
  await run(Effect.gen(function* () {
    let n = 0;
    for (const b of OWN) for (const s of Object.keys(b.states)) {
      yield* TestClock.adjust("1 hour");
      const id = `r${++n}`, body = { id, [b.at]: s, note: "as it is" }, got = yield* outcome(eventsOf(b.record, null, body));
      if (byHand(b, s)) assert.deepEqual([got, recordFrom(b.record, id, (yield* read).own)], ["moved", body], `${b.kind} ${s}`);
      else assert.match(got, new RegExp(`^wrong-party: .*${id}`), `${b.kind} ${s}`);
    }
    assert.ok(n > 380, String(n));
  }));
});

test("every move of every record type is one write, which may also change and take away fields", async () => {
  let moves = 0;
  for (const b of OWN) for (const m of b.moves) for (const from of [m.from].flat()) {
    if (from === "absent" || !byHand(b, from)) continue;
    const to = m.to === "same" ? from : m.to, before = { id: "one", [b.at]: from, note: "old", gone: "soon" };
    const system = b.events[m.on]!.by, observed = typeof system !== "string", at = `${b.kind} ${from} ${m.on}`;
    const after = observed ? { ...before, [b.at]: to } : { id: "one", [b.at]: to, note: "new" };
    if (to === from) continue;
    moves++;
    await run(Effect.gen(function* () {
      yield* send(eventsOf(b.record, null, before));
      const w = eventsOf(b.record, before, after, [m.on]);
      assert.ok("events" in w && w.events.at(-1)!.event === m.on, `${at}: ${JSON.stringify(w)}`);
      const by = observed ? { actor: "system" in system ? system.system : "", entryclass: "observation" as const } : undefined;
      assert.deepEqual([yield* outcome(w, by), recordFrom(b.record, "one", (yield* read).own)], ["moved", after], at);
    }));
  }
  assert.ok(moves > 300, String(moves));
});

const POLICY = { id: "refunds", status: "approved", rule: "30 days", owner: "ada" };
test("an agent's change to an approved policy waits for a person, and the policy stands", async () => {
  await run(Effect.gen(function* () {
    yield* send(eventsOf("policy", null, POLICY));
    const changed = eventsOf("policy", POLICY, { ...POLICY, rule: "60 days" });
    assert.deepEqual("events" in changed && changed.events, [{ node: "policy/refunds", kind: "policy", event: "revise", change: { set: { rule: "60 days" }, removed: [] } }]);
    assert.equal(yield* outcome(changed, { actor: "writer", entryclass: "draft" }), "held");
    assert.deepEqual(recordFrom("policy", "refunds", (yield* read).own), POLICY);
    assert.equal(yield* outcome(changed), "moved");
    assert.deepEqual(recordFrom("policy", "refunds", (yield* read).own), { ...POLICY, rule: "60 days" });
  }));
});

test("each item of a meeting's agenda is a node of its own, and an item left out leaves the meeting", async () => {
  await run(Effect.gen(function* () {
    const one = { id: "m1", status: "open", title: "Launch", agenda: [{ id: "a", status: "pending", topic: "Price" }, { id: "b", status: "pending", topic: "Name" }] };
    yield* send(eventsOf("meeting", null, one));
    assert.deepEqual(recordFrom("meeting", "m1", (yield* read).own), one);
    const two = { ...one, agenda: [{ id: "a", status: "done", topic: "Price", answer: "ten dollars" }] }, w = eventsOf("meeting", one, two);
    assert.deepEqual("events" in w && w.events.map((e) => [e.node, e.event]), [["meeting/m1", "amend"], ["meeting-agenda-item/m1#a", "amend"], ["meeting-agenda-item/m1#a", "do"]]);
    yield* send(w);
    assert.deepEqual(recordFrom("meeting", "m1", (yield* read).own), two);
  }));
});

test("a write that is no event says why", () => {
  const why = (record: string, before: unknown, after: unknown, named?: string[]) => { const w = eventsOf(record, before, after, named); return "refuse" in w ? w.refuse : w.events; };
  assert.deepEqual(why("policy", POLICY, { ...POLICY }), []);
  assert.match(String(why("policy", POLICY, { ...POLICY, status: "draft" })), /refunds is approved: a policy does not go from approved to draft/);
  assert.match(String(why("policy", { ...POLICY, status: "retired" }, { ...POLICY, status: "retired", rule: "none" })), /is over, so what it says stands/);
  assert.match(String(why("policy", { ...POLICY, status: "lost" }, POLICY)), /does not know, so the write is refused: fix the file first/);
  assert.match(String(why("policy", null, { ...POLICY, status: "lost" })), /is one of draft/);
  assert.match(String(why("policy", null, { status: "draft" })), /with no id is no node/);
  assert.match(String(why("glossary", null, { id: "a" })), /has no lifecycle/);
  assert.equal(recordFrom("policy", "refunds", new Map()), null);
});
