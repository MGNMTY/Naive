/** Naive's records through the kernel's door: a write becomes signed events, and the record reads back off its nodes. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host, type Answer } from "../../../../kernel/src/door/index.ts";
import type { Instant, KindId, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part, type World } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { globRegExp, readDataModel, ROOT, venturePaths } from "../../records/index.ts";
import { BLOCKS, KEPT_RECORDS } from "./blocks.ts";
import { REGISTERED, registryFor } from "./index.ts";
import { pathBetween, type ResolvedBlock } from "./record-kind.ts";
import { eventsOf, recordFrom, recordKey, WRITTEN_AS_EVENTS, type Written } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
const host = generateKeyPairSync("ed25519");
/** One business with an empty timeline. Every signature is good here: who may prove what is the door's own test. */
const business = () => Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor(), Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 100, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));

let n = 0;
const send = Effect.fnUntraced(function* (written: Written, by: { readonly actor: string; readonly entryclass: Envelope["entryclass"] } = { actor: "ada", entryclass: "act" }, override: Envelope["events"][number]["override"] = null) {
  if ("refuse" in written) return assert.fail(written.refuse);
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = written.events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "magnanimity", time: "2026-12-23T12:00:00.000Z", ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: written.events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: now.nodeSeq(e.node), override })),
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

/** Every example record Naive ships whose type goes through the door. A file whose name starts with _ is worked out from others. */
const EXAMPLES = (() => {
  const files = globSync("**/*.json", { cwd: ROOT, exclude: (f) => ["node_modules", "dist", ".git", "tools"].includes(typeof f === "string" ? f : (f as { name: string }).name) });
  // A file is the type whose path says most about it: a department's file for the products function is no product.
  const says = (glob: string) => glob.replace(/\*/g, "").length, model = readDataModel().records.map((r) => ({ id: r.id, paths: (r.paths ?? []).map((p) => ({ is: globRegExp(p), says: says(p) })) }));
  const typeOf = new Map(files.map((f) => [f, model.flatMap((r) => r.paths.filter((p) => p.is.test(f)).map((p) => ({ id: r.id, says: p.says }))).sort((a, b) => b.says - a.says)[0]?.id]));
  // An example artifact names the files it was built from and no node, so it is written with them in document-door-test.ts.
  // An example target is accepted by one person and links other records, so it is written in target-door-test.ts.
  return readDataModel().records.filter((r) => WRITTEN_AS_EVENTS.has(r.id) && !["artifact", "target-architecture"].includes(r.id)).flatMap((r) => {
    return files.filter((f) => !basename(f).startsWith("_") && typeOf.get(f) === r.id).map((file) => ({ record: r.id, file, body: JSON.parse(readFileSync(join(ROOT, file), "utf8")) as Fields }))
      // A bet and a plan are registered before anything is read, so one that came out is written step by step in bets-and-plans-door-test.ts.
      .filter(({ body }) => !["bet", "pre-registration"].includes(r.id) || !(body["resolution"] || body["verdict"]));
  });
})();

test("every example record goes through the door and reads back as it was written", async () => {
  const bad: string[] = [];
  for (const { record, file, body } of EXAMPLES) {
    try {
      await run(Effect.gen(function* () {
        const place = file.split("/").slice(-2).join("~"), key = recordKey(record, body, place)!, w = eventsOf(record, null, body, [], place);
        const a: Answer = yield* send(w);
        assert.equal(a.outcome._tag, "moved");
        assert.deepEqual(recordFrom(record, key, (yield* read).own), { ...(KEPT_RECORDS.some((k) => k.record === record) ? {} : { [BLOCKS.find((b) => b.kind === record)?.at ?? "status"]: record === "role" ? "durable" : BLOCKS.find((b) => b.kind === record)?.fallback ?? "declared" }), ...body });
      }));
    } catch (e) { bad.push(`${file}: ${(e as Error).message?.slice(0, 200)} ${JSON.stringify(e).slice(0, 200)}`); }
  }
  assert.deepEqual(bad, []);
});

/** An agent, whose every write is a draft of what it asks. */
const AGENT = { actor: "writer", entryclass: "draft" } as const;
/** The states a record type's own events reach with no system: the ones a person may write a record down in. */
const byHand = (b: ResolvedBlock, s: string) => pathBetween(b, "absent", s)!.every((e) => typeof b.events[e]!.by === "string");
const OWN = BLOCKS.filter((b) => b.list === null);
/** The refusal of a write, or how it landed. */
const outcome = (w: Written, by?: Parameters<typeof send>[1], override?: Parameters<typeof send>[2]) => send(w, by, override).pipe(Effect.map((a) => a.outcome._tag), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));

test("a record of every type is first written in each of its states, but one a system reports", async () => {
  await run(Effect.gen(function* () {
    let n = 0;
    for (const b of OWN) for (const s of Object.keys(b.states)) {
      yield* TestClock.adjust("1 hour");
      const id = `r${++n}`, body = { id, [b.at]: s, note: "as it is" }, got = yield* outcome(eventsOf(b.record, null, body));
      if (byHand(b, s)) assert.deepEqual([got, recordFrom(b.record, id, (yield* read).own)], ["moved", body], `${b.kind} ${s}`);
      else assert.match(got, new RegExp(`^wrong-party: .*${id}`), `${b.kind} ${s}`);
    }
    assert.ok(n > 470, String(n));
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

const BY_HAND = ["connection", "role", "worker"].map((k) => REGISTERED.get(k as KindId)!);
test("a connection, a role and a worker are written in each state and moved along each row, and read back", async () => {
  let moves = 0;
  for (const kind of BY_HAND) for (const m of kind.table.moves) {
    const by = kind.table.events.find((e) => e.kind === m.on)!.by, body = (s: string) => ({ id: "one", status: s, note: "as it is" });
    // What only a system reports is written down by nobody, so a node gets there by its own events.
    const reports = (s: string) => pathBetween(kind.table as never, "absent", s)!.some((e) => kind.table.events.find((x) => x.kind === e)!.by.who === "system");
    await run(Effect.gen(function* () {
      if (m.from !== "absent") {
        if (reports(m.from)) {
          yield* send(eventsOf(kind.id, null, body("connected")));
          yield* send(eventsOf(kind.id, body("connected"), body(m.from)), { actor: "naive:evidence", entryclass: "observation" });
        } else yield* send(eventsOf(kind.id, null, body(m.from)));
      }
      const w = eventsOf(kind.id, m.from === "absent" ? null : body(m.from), body(m.to), [m.on]), at = `${kind.id} ${m.from} ${m.on}`;
      assert.ok("events" in w && w.events.at(-1)!.event === m.on, `${at}: ${JSON.stringify(w)}`);
      if (kind.table.events.find((e) => e.kind === m.on)!.class === "timer") return assert.match(yield* outcome(w), /^authority: .* is raised by replay, never sent/);
      moves++;
      const as = by.who === "system" ? { actor: by.id as string, entryclass: "observation" as const } : undefined;
      const got = [yield* outcome(w, as), recordFrom(kind.id, "one", (yield* read).own)];
      assert.deepEqual(got, ["moved", { ...REQUIRED[kind.id], ...body(m.to) }], at);
    }));
  }
  assert.ok(moves >= 17, String(moves));
});
/** What a node says of itself before its record does, for the fields the record's schema requires. */
const REQUIRED: Readonly<Record<string, Fields>> = { connection: { cluster: "" }, worker: { role: "", sponsor: "", writes: [], deployed_by: "" } };

const WORKER = { id: "w1", role: "sales-rep", sponsor: "ada", writes: ["campaigns/**"], deployed_by: "ada", expires: "2027-01-01T00:00:00Z", status: "active" };
test("a running worker keeps the role it was deployed as and never gains reach, and an agent does not extend it", async () => {
  await run(Effect.gen(function* () {
    assert.equal(yield* outcome(eventsOf("worker", null, WORKER), AGENT), "grants-reach: only a person activates a worker");
    yield* send(eventsOf("worker", null, WORKER));
    const told = (change: Fields, by?: Parameters<typeof send>[1]) => outcome(eventsOf("worker", WORKER, { ...WORKER, ...change }), by);
    assert.match(yield* told({ role: "cfo" }), /^frozen: worker\/w1: role stays as it was/);
    assert.match(yield* told({ writes: ["campaigns/**", "finance/**"] }), /^never-widens: .*finance\/\*\* is not in what it was given/);
    assert.match(yield* told({ expires: "2030-01-01T00:00:00Z" }, AGENT), /^grants-reach/);
    assert.deepEqual(recordFrom("worker", "w1", (yield* read).own), WORKER);
    assert.deepEqual([yield* told({ writes: ["campaigns/spring/**"] }), yield* told({ expires: "2026-12-31T00:00:00Z" })], ["moved", "moved"]);
  }));
});

/** The business's phase moves on, as a person moves it. */
const phaseTo = (read: string, to: string): Written => ({ events: [{ node: "phase/magnanimity" as NodeId, kind: "phase", event: "advance", change: { set: { read, to, gate: true }, removed: [] } }] });
const ASKED = { id: "price", question: "What price?", status: "open" }, DECIDED = { ...ASKED, status: "decided", answer: "$20", decided_by: "ada" };
test("a decision is asked, set aside, answered, changed, reopened and withdrawn through the door, and reads back", async () => {
  await run(Effect.gen(function* () {
    yield* send(phaseTo("discovery", "validation"));
    let now: Fields | null = null;
    for (const [to, events] of [[ASKED, ["propose"]], [{ ...ASKED, question: "What monthly price?" }, ["amend"]], [{ ...ASKED, status: "deferred" }, ["amend", "defer"]], [ASKED, ["resume"]], [DECIDED, ["amend", "decide"]], [{ ...DECIDED, answer: "$25" }, ["revise"]], [ASKED, ["revise", "reopen"]], [{ ...ASKED, status: "withdrawn" }, ["withdraw"]]] as const) {
      const w = eventsOf("decision-record", now, to);
      assert.deepEqual("events" in w ? w.events.map((e) => e.event) : w, events);
      assert.equal(yield* outcome(w), "moved", events.join());
      assert.deepEqual(recordFrom("decision-record", "price", (yield* read).own), to);
      now = to;
    }
  }));
});

test("only a person settles a decision, and an agent's draft of one changes nothing", async () => {
  await run(Effect.gen(function* () {
    yield* send(phaseTo("discovery", "validation"));
    assert.equal(yield* outcome(eventsOf("decision-record", null, ASKED), AGENT), "moved");
    assert.equal(yield* outcome(eventsOf("decision-record", ASKED, DECIDED), AGENT), "held");
    assert.equal(yield* outcome(eventsOf("decision-record", ASKED, DECIDED)), "moved");
    for (const to of [{ ...DECIDED, answer: "$1" }, ASKED]) assert.equal(yield* outcome(eventsOf("decision-record", DECIDED, to), AGENT), "held");
    assert.deepEqual(recordFrom("decision-record", "price", (yield* read).own), DECIDED);
  }));
});

test("a late reopen is judged on the phase and the one-way doors the timeline holds, whatever the write claims", async () => {
  const late = /^guard: work has been built on this decision/, reason = { guard: "fluid", reason: "the market moved" };
  const reopen = (from: Fields) => eventsOf("decision-record", from, { ...from, status: "open" });
  await run(Effect.gen(function* () {
    yield* send(eventsOf("decision-record", null, DECIDED));
    assert.match(yield* outcome(reopen(DECIDED)), late, "nobody has said what phase the business is in");
    yield* send(phaseTo("discovery", "validation"));
    for (const said of [{ door: "one-way" }, { class: "production-ship" }, { class: "pricing" }]) {
      const one = { ...DECIDED, id: Object.values(said)[0]!, ...said };
      yield* send(eventsOf("decision-record", null, one));
      if (said.class === "pricing") yield* send(eventsOf("delegation", null, { root: "founder", one_way_doors: ["pricing"], grants: [] }));
      assert.match(yield* outcome(reopen(one)), late, one.id);
      assert.match(yield* outcome(eventsOf("decision-record", one, { ...one, door: "two-way", class: "wording", status: "open" })), /^frozen/, "calling it another door is no way round");
      assert.equal(yield* outcome(reopen(one), undefined, reason), "moved");
    }
    yield* send(phaseTo("validation", "beachhead"));
    const w = reopen(DECIDED), claims = "events" in w ? { events: w.events.map((e) => ({ ...e, change: { set: { late: false, phase: "discovery" }, removed: [] } })) } : w;
    assert.match(yield* outcome(claims), late);
    assert.match(yield* outcome(w, AGENT, null), late);
    assert.equal(yield* outcome(w, undefined, reason), "moved");
  }));
});

test("a kind that still takes a fact from its write says so instead of moving on it", () => {
  assert.ok(["connection", "decision-record", "permission", "role", "worker"].every((r) => WRITTEN_AS_EVENTS.has(r)));
  assert.match(String((eventsOf("signing-key", null, { id: "a" }) as { refuse: string }).refuse), /moves on a fact its write only claims/);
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
  assert.match(String(why("framework", null, { id: "a" })), /has no lifecycle/);
  assert.equal(recordFrom("policy", "refunds", new Map()), null);
});

test("a record with no status is a person's: an agent's write of it waits, and so does a change and an end", async () => {
  for (const { record, key } of KEPT_RECORDS) await run(Effect.gen(function* () {
    const place = key === "given" ? "first" : undefined, id = key === "id" ? { id: "one" } : {};
    const first: Fields = { ...id, note: "old", gone: "soon" }, then: Fields = { ...id, note: "new" }, at = recordKey(record, first, place)!;
    const stands = Effect.map(read, (w) => recordFrom(record, at, w.own));
    /** One write, asked by an agent and then by a person: what each is told, and how the record stands after. */
    const both = Effect.fnUntraced(function* (w: Written) {
      const asked = yield* outcome(w, AGENT), waits = yield* stands;
      return [asked, waits, yield* outcome(w), yield* stands];
    });
    assert.deepEqual(yield* both(eventsOf(record, null, first, [], place)), ["held", null, "moved", first], record);
    const changed = eventsOf(record, first, then, [], place);
    assert.deepEqual("events" in changed && changed.events.map((e) => [e.event, e.change]), [["revise", { set: { note: "new" }, removed: ["gone"] }]]);
    assert.deepEqual(yield* both(changed), ["held", first, "moved", then]);
    assert.deepEqual(yield* both(eventsOf(record, then, null, [], place)), ["held", then, "moved", null]);
    assert.match(yield* outcome(changed), /^no-row: a retired/);
  }));
});

test("a type whose status has no rules yet, or that code reports, is not hidden behind the shared lifecycle", () => {
  const kept = new Set(KEPT_RECORDS.map((k) => k.record));
  for (const owed of ["venture", "supplier", "product", "opportunity", "metric-reading"]) assert.ok(!kept.has(owed), owed);
  for (const has of ["mission", "vision", "founder", "workspace-founder", "customer", "party"]) assert.ok(kept.has(has), has);
  assert.match(String((eventsOf("department", null, { name: "Sales" }) as { refuse: string }).refuse), /holds no id, so say which one it is/);
});
