// What every timeline adapter must do, run against each one: in memory, files, SQLite and Postgres. An adapter's own
// test runs the cases of `timelineContract` with its layer and adds only what its store alone can break.

import assert from "node:assert/strict";
import { Effect, Fiber, type Layer } from "effect";
import { TestClock } from "effect/testing";
import { brokenAt, dueOnReplay, type Envelope, type Judged, type Line, mayLeave, restoreFrom, startTimer, Timeline } from "./timeline.ts";

const event = (node: string, seen = 0): Envelope["events"][number] => ({ node, kind: "grant", event: "fund", seen, override: null });
/** One judged act over these nodes. */
export const act = (id: string, over: Partial<Envelope> = {}, outcome?: Judged["outcome"], recordedAt = "2026-01-01T00:00:00.000Z"): Judged => {
  const envelope: Envelope = {
    id, source: "test", events: [event("grant/1")], time: "2026-01-01T00:00:00.000Z", entryclass: "act", actor: "ada", accepts: null, declines: null,
    payloadDigest: "d", payload: "sealed", traceparent: null, signature: "s", ...over,
  };
  return { envelope, outcome: outcome ?? { _tag: "moved", events: envelope.events.map(() => ({ guardsHeld: ["money"], overridden: [], timers: [] })) }, tableVersions: envelope.events.map(() => "t1"), vocabulary: "v1", recordedAt };
};

/** Every case, as an Effect the adapter's test runs. `layer(from)` is a store holding these lines, or an empty one. */
export const timelineContract = (layer: (from?: readonly Line[]) => Layer.Layer<typeof Timeline.Identifier, unknown>): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  const it = (what: string, body: Effect.Effect<void, unknown, typeof Timeline.Identifier>) =>
    cases.set(what, body.pipe(Effect.provide(layer()), Effect.provide(TestClock.layer())));

  it("the lines a process keeps are the ones the whole store holds, after every append and every refused one", Effect.gen(function* () {
    const t = yield* Timeline;
    assert.deepEqual(yield* t.lines, []);
    for (let i = 0; i < 6; i++) {
      yield* t.append(act(`l${i}`, { entryclass: "observation" }), i);
      yield* t.append(act(`late${i}`, { entryclass: "observation" }), i).pipe(Effect.flip);
      assert.deepEqual(yield* t.lines, yield* t.read(0));
    }
    const kept = yield* t.lines;
    yield* t.append(act("after", { entryclass: "observation" }), 6);
    assert.equal(kept.length, 6);
  }));

  it("lines come back in order with everything the door stamped", Effect.gen(function* () {
    const t = yield* Timeline;
    assert.equal((yield* t.head).seq, 0);
    const override = { guard: "money", reason: "the board agreed" };
    const reason = act("a", { events: [{ ...event("grant/1"), override }] }, { _tag: "moved", events: [{ guardsHeld: [], overridden: [override], timers: [] }] });
    const a = yield* t.append(reason, 0), b = yield* t.append(act("b", { events: [event("grant/1", 1)] }), 1);
    const lines = yield* t.read(0);
    assert.deepEqual(lines, [a, b]);
    assert.deepEqual([a.envelope, a.outcome, a.tableVersions, a.vocabulary], [reason.envelope, reason.outcome, ["t1"], "v1"]);
    assert.deepEqual(yield* t.read(1), [b]);
    assert.equal(brokenAt(lines, null), null);
    assert.deepEqual(yield* t.head, { seq: 2, recordedAt: b.recordedAt, hash: b.hash });
  }));

  it("a line judged before another landed is refused and writes nothing (models/admit, nocas)", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* t.append(act("a"), 0);
    const e = yield* Effect.flip(t.append(act("b", { events: [event("other/1")] }), 0));
    assert.deepEqual([e._tag, "last" in e && e.last], ["HeadMoved", 1]);
    assert.equal((yield* t.read(0)).length, 1);
  }));

  it("an act on something its signer has not read goes back to them, whatever head it was judged at (models/seen-by-signer, judgedagain)", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* t.append(act("amend"), 0);
    for (const expected of [0, 1]) {
      const e = yield* Effect.flip(t.append(act("approve"), expected));
      assert.deepEqual([e._tag, "now" in e && e.now], ["SubjectMoved", 1]);
    }
    yield* t.append(act("measured", { entryclass: "observation" }), 1);
    assert.equal((yield* t.read(0)).length, 2);
  }));

  it("the same act again gets its first line, though the head has moved", Effect.gen(function* () {
    const t = yield* Timeline;
    const a = yield* t.append(act("a"), 0);
    yield* t.append(act("b", { events: [event("grant/1", 1)] }), 1);
    assert.deepEqual(yield* t.append(act("a"), 0), a);
    assert.equal((yield* t.read(0)).length, 2);
  }));

  it("an id used again for another act is refused", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* t.append(act("a"), 0);
    assert.equal((yield* Effect.flip(t.append(act("a", { payloadDigest: "other" }), 1)))._tag, "IdReused");
    assert.equal((yield* t.read(0)).length, 1);
  }));

  it("writers at once: one lands per sequence, and every one lands once it judges again", Effect.gen(function* () {
    const t = yield* Timeline;
    const once = yield* Effect.forEach([1, 2, 3, 4], (n) => t.append(act(`x${n}`, { events: [event(`x/${n}`)] }), 0).pipe(Effect.result), { concurrency: "unbounded" });
    assert.equal(once.filter((r) => r._tag === "Success").length, 1);
    const land = (id: string): Effect.Effect<unknown, unknown> => t.head.pipe(Effect.flatMap((h) => t.append(act(id, { events: [event(id)] }), h.seq)), Effect.catchTag("HeadMoved", () => land(id)));
    yield* Effect.forEach([1, 2, 3, 4, 5, 6], (n) => land(`y${n}`), { concurrency: "unbounded" });
    const lines = yield* t.read(0);
    assert.deepEqual(lines.map((l) => l.seq), [1, 2, 3, 4, 5, 6, 7]);
    assert.equal(brokenAt(lines, null), null);
  }));

  it("a node's sequence counts its moves: each node of a line, and no held or refused line", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* t.append(act("a", { events: [event("grant/1"), event("budget/1")] }), 0);
    const held = yield* t.append(act("b", { entryclass: "draft" }, { _tag: "held" }), 1);
    const refused = yield* t.append(act("c", { entryclass: "observation" }, { _tag: "refused", rule: "no-row" }), 2);
    assert.deepEqual([held.nodeSeqs, refused.nodeSeqs], [{}, {}]);
    assert.deepEqual((yield* t.append(act("d", { events: [event("budget/1", 1), event("budget/1", 1)] }), 3)).nodeSeqs, { "budget/1": 3 });
    assert.deepEqual((yield* t.append(act("e", { events: [event("grant/1", 1)] }), 4)).nodeSeqs, { "grant/1": 2 });
  }));

  it("a draft is answered once, and only a held line is a draft", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* t.append(act("d", { entryclass: "draft" }, { _tag: "held" }), 0);
    yield* t.append(act("yes", { accepts: 1 }), 1);
    const again = yield* Effect.flip(t.append(act("yes again", { accepts: 1, events: [event("grant/1", 1)] }), 2));
    assert.deepEqual([again._tag, "by" in again && again.by], ["DraftAnswered", 2]);
    assert.equal((yield* Effect.flip(t.append(act("not a draft", { accepts: 2, events: [event("grant/1", 1)] }), 2)))._tag, "DraftAnswered");
    assert.equal((yield* t.read(0)).length, 2);
  }));

  it("whoever waits for a line past a sequence is told once it lands, and at once when it is there", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* t.append(act("a", { entryclass: "observation" }), 0);
    yield* t.past(0);
    const waits = yield* Effect.forkChild(Effect.andThen(t.past(1), t.head));
    for (let i = 0; i < 20; i++) yield* Effect.yieldNow;
    assert.equal(waits.pollUnsafe(), undefined);
    yield* t.append(act("b", { entryclass: "observation" }), 1);
    assert.equal((yield* Fiber.join(waits)).seq, 2);
  }));

  it("the record time is the time the door judged at, whatever the store's clock says", Effect.gen(function* () {
    const t = yield* Timeline;
    yield* TestClock.setTime(Date.parse("2026-03-01T00:00:00.000Z"));
    yield* t.append(act("a", {}, undefined, "2026-02-28T23:59:59.000Z"), 0);
    assert.deepEqual((yield* t.read(0)).map((l) => l.recordedAt), ["2026-02-28T23:59:59.000Z"]);
  }));

  it("a deadline is read from the event that started it, so a changed rule moves no past deadline (models/replay-fix, norecord)", Effect.gen(function* () {
    const t = yield* Timeline;
    const review = (at: number) => at + 2, started = (due: number) => ({ guardsHeld: [], overridden: [], timers: [{ timer: "review", due }] });
    yield* t.append(act("a", { events: [event("grant/1"), event("grant/2")] }, { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: [startTimer("review", review, 10)] }, started(40)] }), 0);
    const [line] = yield* t.read(0), moved = line?.outcome._tag === "moved" ? line.outcome.events : [];
    assert.deepEqual(moved.map((e) => dueOnReplay(e, "review")), [12, 40]);
    assert.equal(moved[0] && dueOnReplay(moved[0], "other"), undefined);
  }));

  it("a host put back to an earlier point starts from the shipped lines, and a line nobody was told about gives up its sequence (models/restore, leavefirst and frombackup)", Effect.gen(function* () {
    const t = yield* Timeline;
    for (const [i, id] of ["a", "b", "c"].entries()) yield* t.append(act(id, { events: [event(id)] }), i);
    const lines = yield* t.read(0), shippedThrough = 2;
    const told = lines.filter((l) => mayLeave(l.seq, shippedThrough));
    assert.deepEqual(told.map((l) => l.seq), [1, 2]);
    const restored = restoreFrom([...told].reverse());
    assert.equal(restored._tag, "Restored");
    if (restored._tag !== "Restored") return;
    const after = yield* Effect.gen(function* () {
      const again = yield* Timeline;
      yield* again.append(act("d", { events: [event("d")] }), 2);
      return yield* again.read(0);
    }).pipe(Effect.provide(layer(restored.lines)));
    assert.deepEqual(after.map((l) => [l.seq, l.envelope.id]), [[1, "a"], [2, "b"], [3, "d"]]);
    assert.deepEqual(after.slice(0, 2), told);
  }));

  it("a restore refuses a missing line and a changed one", Effect.gen(function* () {
    const t = yield* Timeline;
    for (const [i, id] of ["a", "b", "c"].entries()) yield* t.append(act(id, { events: [event(id)] }), i);
    const lines = yield* t.read(0);
    assert.deepEqual(restoreFrom(lines.filter((l) => l.seq !== 2)), { _tag: "Gap", missing: 2 });
    const changed = restoreFrom(lines.map((l) => (l.seq === 2 ? { ...l, vocabulary: "other" } : l)));
    assert.deepEqual([changed._tag, "seq" in changed && changed.seq], ["ChainBroken", 2]);
  }));
  return cases;
};
