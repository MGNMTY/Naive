/** A document through the kernel's door: its rungs climb in order, go stale with what they were built from, and go out only on a person's decision for those exact words. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host } from "../../../../kernel/src/door/index.ts";
import type { Instant, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { shipped } from "../library.ts";
import { registryFor, type Library } from "./index.ts";
import { eventsOf, pinsOf, recordFrom, recordKey } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const ANA: By = { actor: "ana", entryclass: "act" }, WRITER: By = { actor: "marketing-agent", entryclass: "draft" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");
const LIBRARY = await Effect.runPromise(shipped().pipe(Effect.provide(NodeFs)));

const business = (library: Library) => Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor([], library), Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<ReturnType<typeof business>>>, library: Library = LIBRARY): Promise<A> =>
  Effect.runPromise(body.pipe(Effect.provide(business(library))) as Effect.Effect<A, unknown>);

let n = 0;
/** One write, and how it landed or why it was refused. */
const write = Effect.fnUntraced(function* (record: string, before: Fields | null, after: Fields, by: By = ANA) {
  const w = eventsOf(record, before, after);
  if ("refuse" in w) return `unwritten: ${w.refuse}`;
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = w.events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "magnanimity", time: NOW, ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: w.events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: now.nodeSeq(e.node), override: null })),
    payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }),
  }).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));
});
const world = Effect.gen(function* () {
  const w = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(w.broken, []);
  return w;
});
const reads = (a: Fields) => Effect.map(world, (w) => recordFrom("artifact", recordKey("artifact", a)!, w.own));
const causes = (node: string) => Effect.map(world, (w) => w.nodes("document")!.find((d) => d.id === node as NodeId)?.causes.map((c) => c.kind) ?? []);
/** What an artifact says it was built from: each record's nodes at the version they are at now. */
const from = Effect.fnUntraced(function* (...records: readonly (readonly [string, string])[]) {
  const { own } = yield* world;
  return records.map(([record, id]) => { const nodes = pinsOf(record, id, own); assert.ok(nodes.length, id); return { record: `${record}/${id}.json`, nodes }; });
});

const sha = (c: string) => c.repeat(64);
const PAID = { id: "hero", status: "active", title: "One plan, twenty dollars" }, COPY = "document/site-copy#reading-copy", PAGE = "document/site-copy#interactive";
const rung = (r: string, format: string, words: string, more: Fields = {}): Fields => ({ id: `site-copy-${r}`, kind: "site", title: "Site copy", document_kind: "site-copy", format, built_at: NOW, output: { path: `artifacts/site-copy-${r}`, sha256: sha(words) }, ...more });
/** The decision to publish these words of this artifact. */
const decision = (artifact: string, words: string, more: Fields = {}): Fields =>
  ({ id: `publish-${artifact}-${words}`, question: "Publish it?", status: "decided", class: "public-commitment", answer: "publish", publish: { channel: "site", artifact, sha256: sha(words), door: "two-way" }, ...more });
const yes = (a: Fields): Fields => ({ ...a, approved_by: "ana" });
/** An approved reading copy built on one record, as each case starts. */
const approved = Effect.gen(function* () {
  assert.equal(yield* write("architecture-principle", null, PAID), "moved");
  const copy = rung("reading-copy", "md", "a", { built_from: yield* from(["architecture-principle", "hero"]) });
  assert.equal(yield* write("artifact", null, copy, WRITER), "moved", "an agent drafts from the records");
  assert.equal(yield* write("artifact", copy, yes(copy)), "moved");
  return yes(copy);
});

test("a site climbs from its reading copy to a live page, and each rung reads back as it was written", () => run(Effect.gen(function* () {
  const copy = yield* approved;
  assert.deepEqual(yield* reads(copy), copy);
  const page = rung("interactive", "html", "b", { built_from: yield* from(["artifact", "site-copy#reading-copy"]) });
  assert.equal(yield* write("artifact", null, yes(page)), "moved", "written down approved, it is drafted and then approved");
  const live = yes(rung("live", "site", "c", { built_from: yield* from(["artifact", "site-copy#interactive"]) })), out = { ...live, published: true };
  assert.equal(yield* write("artifact", null, live), "moved");
  assert.equal(yield* write("decision-record", null, decision("site-copy-live", "c")), "moved");
  assert.equal(yield* write("artifact", live, out), "moved");
  assert.deepEqual([yield* reads(copy), yield* reads(page), yield* reads(out)], [copy, yes(page), out]);
})));

test("a rung waits for the words of the rung below it to be approved, and says which it was built on", () => run(Effect.gen(function* () {
  const copy = rung("reading-copy", "md", "a", { built_from: [] }), page = rung("interactive", "html", "b", { built_from: [] });
  assert.match(yield* write("artifact", null, page), /^guard: the rung below is not approved yet: document\/site-copy#reading-copy$/);
  yield* write("artifact", null, copy);
  assert.match(yield* write("artifact", null, page), /^guard: the rung below is not approved yet/);
  yield* write("artifact", copy, yes(copy));
  assert.match(yield* write("artifact", null, page), /^guard: .*names no version of document\/site-copy#reading-copy/);
  assert.equal(yield* write("artifact", null, { ...page, built_from: yield* from(["artifact", "site-copy#reading-copy"]) }), "moved");
})));

test("a document goes stale when a record it was built from changes, and is drafted again before anyone approves or publishes it", () => run(Effect.gen(function* () {
  const copy = yield* approved, moved = { ...PAID, title: "One plan, thirty dollars" };
  yield* write("decision-record", null, decision("site-copy-reading-copy", "a"));
  assert.equal(yield* write("architecture-principle", PAID, moved), "moved");
  assert.deepEqual(yield* causes(COPY), ["stale"]);
  assert.match(yield* write("artifact", copy, { ...copy, published: true }), /^guard: it was built from what has changed since: architecture-principle\/hero\. Draft it again first/);
  const again = rung("reading-copy", "md", "d", { built_from: yield* from(["architecture-principle", "hero"]) });
  assert.equal(yield* write("artifact", copy, again, WRITER), "held", "an agent's new draft over approved words waits for a person");
  assert.equal(yield* write("artifact", copy, again), "moved");
  assert.deepEqual([yield* causes(COPY), yield* reads(again)], [[], again], "the new draft is nobody's approval");
  assert.equal(yield* write("architecture-principle", moved, PAID), "moved");
  assert.match(yield* write("artifact", again, yes(again)), /^guard: it was built from what has changed since/);
})));

test("a rung goes stale when the words below it change, and not when they are only approved or published", () => run(Effect.gen(function* () {
  const copy = yield* approved, page = yes(rung("interactive", "html", "b", { built_from: yield* from(["artifact", "site-copy#reading-copy"]) }));
  yield* write("artifact", null, page);
  yield* write("decision-record", null, decision("site-copy-reading-copy", "a"));
  assert.equal(yield* write("artifact", copy, { ...copy, published: true }), "moved");
  assert.deepEqual(yield* causes(PAGE), []);
  const { approved_by: _by, ...words } = copy, again = { ...words, output: { path: "artifacts/site-copy-reading-copy", sha256: sha("e") } };
  assert.equal(yield* write("artifact", { ...copy, published: true }, again), "moved");
  assert.deepEqual([...yield* causes(PAGE)].sort(), ["blocked", "stale"]);
  yield* write("artifact", again, yes(again));
  assert.deepEqual(yield* causes(PAGE), ["stale"], "approving the new words does not make the page built on them");
})));

test("nothing goes out but the exact words a person decided to publish", () => run(Effect.gen(function* () {
  const copy = yield* approved, out = { ...copy, published: true }, wait = /^guard: publishing waits on a decided public-commitment decision for exactly these words/;
  assert.match(yield* write("artifact", copy, out), wait, "with no decision at all");
  for (const d of [decision("site-copy-reading-copy", "a", { status: "open" }), decision("site-copy-reading-copy", "b"), decision("one-pager-reading-copy", "a"), { ...decision("site-copy-reading-copy", "a", { answer: "hold" }), id: "hold" }, { ...decision("site-copy-reading-copy", "a", { class: "pricing" }), id: "price" }]) {
    assert.equal(yield* write("decision-record", null, d), "moved");
    assert.match(yield* write("artifact", copy, out), wait, d.id as string);
  }
  yield* write("decision-record", decision("site-copy-reading-copy", "a", { status: "open" }), decision("site-copy-reading-copy", "a"));
  assert.match(yield* write("artifact", copy, out, WRITER), /^person-originates/);
  assert.equal(yield* write("artifact", copy, out), "moved");
})));

test("only a person approves, whatever name a draft holds", () => run(Effect.gen(function* () {
  const copy = rung("reading-copy", "md", "a", { built_from: [] });
  yield* write("artifact", null, copy);
  assert.equal(yield* write("artifact", copy, yes(copy), WRITER), "held");
  assert.deepEqual(yield* reads(copy), copy);
})));

test("a document says what it is: a kind and a format its catalog has, under its own name", () => run(Effect.gen(function* () {
  const copy = rung("reading-copy", "md", "a", { built_from: [] });
  for (const [a, why] of [[{ ...copy, document_kind: "site" }, /^guard: no document kind site/], [{ ...copy, format: "pptx" }, /^guard: .* is not made as pptx/], [{ ...copy, id: "site-copy-first" }, /^guard: site-copy-first is no name of/],
    [{ ...copy, id: "one-pager-live", document_kind: "one-pager", format: "site" }, /^guard: .* is not made as site/], [{ ...copy, id: "elsewhere" }, /^unwritten: elsewhere names no rung of site-copy/]] as const) assert.match(yield* write("artifact", null, a), why);
  yield* write("artifact", null, copy);
  const { document_kind: _kind, ...free } = copy;
  assert.match(yield* write("artifact", copy, { ...copy, document_kind: "one-pager" }), /^(unwritten|frozen|no-row)/);
  assert.match(yield* write("artifact", copy, yes(free)), /^(unwritten|frozen|no-row)/, "leaving the kind out is no way off the ladder");
  assert.deepEqual(yield* reads(copy), copy);
})));

test("an artifact of no document kind is one rung alone, held to its records and its decision", () => run(Effect.gen(function* () {
  assert.equal(yield* write("architecture-principle", null, PAID), "moved");
  const deck = { id: "launch-deck", kind: "deck", title: "Launch", built_at: NOW, built_from: yield* from(["architecture-principle", "hero"]), output: { path: "artifacts/launch.pdf", sha256: sha("a") } };
  assert.equal(yield* write("artifact", null, yes(deck)), "moved");
  assert.match(yield* write("artifact", yes(deck), { ...yes(deck), published: true }), /^guard: publishing waits/);
  assert.deepEqual(yield* reads(deck), yes(deck));
})));

test("what names only a file cannot be approved, because nobody can say whether the file changed", () => run(Effect.gen(function* () {
  for (const [i, at] of [{ sha256: sha("0") }, {}, { nodes: [] }].entries()) {
    const deck = { id: `deck-${i}`, kind: "deck", title: "Launch", built_at: NOW, built_from: [{ record: "venture.json", ...at }] };
    assert.equal(yield* write("artifact", null, deck), "moved");
    assert.match(yield* write("artifact", deck, yes(deck)), /^guard: built_from names the file venture\.json and none of its nodes/);
  }
  const deck = { id: "deck", kind: "deck", title: "Launch", built_at: NOW, built_from: [{ record: "architecture-principle/ghost.json", nodes: [{ id: "architecture-principle/ghost", version: sha("0") }] }] };
  yield* write("artifact", null, deck);
  assert.match(yield* write("artifact", deck, yes(deck)), /^guard: built_from names architecture-principle\/ghost, which nobody has written/);
})));

test("a business whose registry was handed no ladder drafts no document of a known kind", () => run(Effect.gen(function* () {
  assert.match(yield* write("artifact", null, rung("reading-copy", "md", "a", { built_from: [] })), /^guard: the ladder this document climbs could not be read/);
}), {}));
