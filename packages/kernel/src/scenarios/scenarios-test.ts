// What the runtime must do before a product is blamed for anything: every scenario here goes in through the door of a
// whole host over real files, with a made-up product (studio.ts) and no code of a real one.
//
// The list is the finish line. `open` says what is missing where a scenario does not hold yet. An open scenario that
// starts to hold fails this file until its `open` is taken away, so the list of open ones only shrinks.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Cause, Effect, Exit, Layer, Stream, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { look as read, watch } from "../client/index.ts";
import { erasedWith, upstream } from "../graph/index.ts";
import type { KindId, NodeId } from "../machine/machine.ts";
import { checkSaved, keepChecked, type Finding } from "../door/index.ts";
import { NodeFs } from "../ports/fs.ts";
import { lineFile, SEGMENT, segmentFile, segmentText } from "../ports/timeline-files.ts";
import { ChainBroken, hashOf, snapshotOf, StoreFailed, Timeline, type Line } from "../ports/timeline.ts";
import { memoryTracer } from "../ports/tracer.ts";
import type { Reader } from "../reads/index.ts";
import { project, type Projection } from "../projections/projection.ts";
import { filesProjector } from "../projections/projector-files.ts";
import { at, lines, look, outside, process, quiet, runsAre, savedPath, say, settle, signsFor, type Business, type Outside } from "./host.ts";
import { Bank, Site, studio, studioNext, type Fields } from "./studio.ts";

type Aspect = "structure" | "behavior" | "function" | "effects" | "derivation" | "authority" | "observation" | "purpose";
interface Given { readonly b: Business; readonly w: Outside; readonly other: Business; readonly files: () => readonly string[] }
interface Scenario { readonly aspect: Aspect; readonly it: string; readonly open?: string; readonly run: (given: Given) => Effect.Effect<void, unknown, never> }
const registry = await Effect.runPromise(studio), next = await Effect.runPromise(studioNext);

const ada: Reader = { actor: "ada", as: "act" };
const PLAN = "plan/spring", LAUNCH = "launch/spring", GOAL = "goal/budget", GATE = "gate/launch";
/** A goal that allows 100, a plan somebody drafted, and a launch that needs both. */
const drafted = Effect.gen(function* () {
  yield* at(0);
  yield* say({ by: "ada", on: GOAL, event: "set", set: { limit: 100 } });
  yield* say({ by: "scout", on: PLAN, event: "write", set: { title: "Spring" } });
  yield* say({ by: "scout", on: LAUNCH, event: "draft", set: { plan: PLAN, goal: GOAL, cost: 40 } });
});
const agreed = drafted.pipe(Effect.andThen(say({ by: "ada", on: PLAN, event: "agree" })));
const approved = agreed.pipe(Effect.andThen(say({ by: "ada", on: LAUNCH, event: "approve" })));
/** The gate needs the plan: said by a person as a relation, so it holds before there is any plan. */
const gated = Effect.gen(function* () {
  yield* say({ by: "ada", on: "relation/r1", event: "propose", set: { edge: "requires", dependent: GATE, on: PLAN, valid: null } });
  yield* say({ by: "ada", on: "relation/r1", event: "assert" });
});
const ANN = "contact/ann", ANNE = "contact/anne", ADA = { actor: "ada", as: "act" } as const, BEN = { actor: "ben", as: "act" } as const;
/** One person written down twice, both trusted, and a gate that needs each. */
const twice = Effect.gen(function* () {
  yield* at(0);
  for (const [on, name, seenBy] of [[ANN, "Ann", ["ada", "ben"]], [ANNE, "Anne L.", ["ada"]]] as const) {
    yield* say({ by: "ada", on, event: "meet", set: { name, with: seenBy } }); yield* say({ by: "ada", on, event: "trust" });
  }
  for (const [i, on] of [ANN, ANNE].entries()) {
    yield* say({ by: "ada", on: `relation/g${i}`, event: "propose", set: { edge: "requires", dependent: `gate/g${i}`, on, valid: null } }); yield* say({ by: "ada", on: `relation/g${i}`, event: "assert" });
  }
});
const pairs = (id: string, kept: string, other: string, by = "scout") => say({ by, on: `same/${id}`, event: "propose", set: { kept, other, why: "one address" } });
/** What a person signs to join two: what they read of both, as it stands. */
const reads = (kept: string, other: string) => Effect.map(read(ADA), (v) => ({ ...v.asOne(kept, other)! }));
const join2 = Effect.fnUntraced(function* (id: string, kept: string, other: string) {
  yield* pairs(id, kept, other, "ada");
  return yield* say({ by: "ada", on: `same/${id}`, event: "join", set: yield* reads(kept, other) });
});
const part = (id: string, set: Fields = { starts: [], leaves: [] }) => say({ by: "ada", on: `same/${id}`, event: "part", set: { why: "two people after all", ...set } });
const standing = Effect.map(look(), (l) => l.states.get(LAUNCH as NodeId)!.standing), failing = Effect.map(look(), (l) => l.runs.find((r) => r.own.s === "failed")!.id as string);
/** Every act answered within a second. The times are in the message, so a slower computer's log says how much slower. */
const inTime = (took: readonly { readonly which: string; readonly ms: number }[]) => assert.ok(took.every((x) => x.ms < 1_000), `slower than a second: ${took.map((x) => `${x.which} ${x.ms} ms`).join(", ")}`);
/** A business with this much behind it, as its host leaves it: whole segments, the newest lines, and the state it saved. */
const longHistory = Effect.fnUntraced(function* (b: Business, n: number) {
  const [first] = yield* process(b, Effect.gen(function* () { yield* at(0); yield* say({ by: "ada", on: "plan/0", event: "write" }); return yield* lines; }));
  const long: Line[] = [first!];
  for (let i = 1; i < n; i++) {
    const l = first!, node = `plan/${i}`, line = { ...l, seq: i + 1, prev: long[i - 1]!.hash, nodeSeqs: { [node]: 1 }, envelope: { ...l.envelope, id: `h${i}`, events: [{ ...l.envelope.events[0]!, node }] } };
    long.push({ ...line, hash: hashOf(line) });
  }
  const whole = n - (n % SEGMENT);
  for (let end = SEGMENT; end <= whole; end += SEGMENT) writeFileSync(join(b.dir, segmentFile(end)), segmentText(long.slice(end - SEGMENT, end), signsFor(b)));
  for (const l of long.slice(whole)) writeFileSync(join(b.dir, lineFile(l.seq)), `${JSON.stringify(l)}\n`);
  assert.equal((yield* process(b, say({ by: "ada", on: "plan/before", event: "write" }))).is, "moved");
});
/** A saved state with one letter changed. */
const edited = (text: string): string => { const i = text.length - 40; return `${text.slice(0, i)}${text[i] === "A" ? "B" : "A"}${text.slice(i + 1)}`; };
const missing = (what: string) => () => Effect.sync(() => assert.fail(`the kernel has no ${what}`));
const inOne = <R,>(body: Effect.Effect<void, unknown, R>) => ({ b }: Given) => process(b, body);
const withWorld = <R,>(body: (w: Outside) => Effect.Effect<void, unknown, R>) => ({ b, w }: Given) => process(b, body(w));

const SCENARIOS: readonly Scenario[] = [
  // ---------------------------------------------------------------- structure
  { aspect: "structure", it: "a node nobody has touched is absent, and its first event brings it into being", run: inOne(Effect.gen(function* () {
    yield* at(0);
    assert.equal((yield* look()).s(PLAN), "absent");
    yield* say({ by: "ada", on: PLAN, event: "write" });
    assert.equal((yield* look()).s(PLAN), "draft");
  })) },
  { aspect: "structure", it: "a node that names another is linked to it, and nobody hands the link in", run: inOne(Effect.gen(function* () {
    yield* drafted;
    assert.deepEqual([...upstream((yield* look()).graph, LAUNCH as NodeId)].sort(), [GOAL, PLAN]);
  })) },
  { aspect: "structure", it: "a kind of node the product does not have is refused", run: inOne(Effect.gen(function* () {
    yield* at(0);
    assert.match((yield* say({ by: "ada", on: "invoice/1", event: "write" })).why, /^unknown-kind/);
  })) },
  { aspect: "structure", it: "two businesses on the same runtime never see each other", run: ({ b, other }) => Effect.gen(function* () {
    yield* process(b, agreed);
    yield* process(other, Effect.gen(function* () { assert.equal((yield* look()).s(PLAN), "absent"); yield* say({ by: "ben", on: PLAN, event: "write" }); }));
    yield* process(b, Effect.gen(function* () { assert.equal((yield* look()).s(PLAN), "agreed"); }));
  }) },
  { aspect: "structure", it: "one business tells another something, which arrives once and after what caused it", run: ({ b, other }) => Effect.gen(function* () {
    const tell = (text: string) => say({ by: "ada", on: "partner/other", event: "tell", set: { text } });
    yield* at(0);
    yield* process(other, say({ by: "ben", on: "partner/acme", event: "know", set: { business: "acme" } }));
    b.world.behave["tell"] = "lost";
    // The answer to the first is lost and the process dies, so the next one sends both.
    yield* process(b, Effect.gen(function* () {
      yield* say({ by: "ada", on: "partner/other", event: "know", set: { business: "other" } });
      yield* tell("the launch is on"); assert.deepEqual(yield* runsAre(["reconciling"]), ["reconciling"]);
    }));
    delete b.world.behave["tell"];
    yield* process(b, Effect.gen(function* () {
      yield* tell("it is on Friday"); yield* quiet;
      yield* TestClock.adjust("2 minutes");
      assert.deepEqual(yield* runsAre(["done", "done"]), ["done", "done"]);
    }));
    yield* process(other, Effect.gen(function* () {
      assert.deepEqual((yield* look()).data("partner/acme")["heard"], ["the launch is on", "it is on Friday"]);
      assert.deepEqual((yield* lines).map((l) => [l.envelope.actor, l.outcome._tag]), [["ben", "moved"], ["acme", "moved"], ["acme", "moved"]]);
    }));
  }) },
  { aspect: "structure", it: "messages go out and come in the same over sealed lines, a saved state and a start between any two", run: ({ b, other }) => Effect.gen(function* () {
    const small = { block: 2, every: 1 }, theirs: Business = { ...other, ...small }, mine: Business = { ...b, ...small, peers: () => [theirs] };
    const kept = (x: Business) => readdirSync(x.dir).filter((f) => f.endsWith(".segment")).length;
    yield* at(0);
    yield* process(theirs, say({ by: "ben", on: "partner/acme", event: "know", set: { business: "acme" } }));
    yield* process(mine, say({ by: "ada", on: "partner/other", event: "know", set: { business: "other" } }));
    for (const n of [1, 2, 3]) yield* process(mine, Effect.gen(function* () {
      yield* say({ by: "ada", on: "partner/other", event: "tell", set: { text: `news ${n}` } }); yield* quiet;
      // A day's work in between, so the line a message comes from is old and the state kept is newer.
      yield* say({ by: "ada", on: `plan/${n}`, event: "write" });
      assert.deepEqual(yield* runsAre(Array.from({ length: n }, () => "done")), Array.from({ length: n }, () => "done"));
    }));
    yield* process(theirs, Effect.gen(function* () {
      assert.deepEqual((yield* look()).data("partner/acme")["heard"], ["news 1", "news 2", "news 3"]);
      assert.deepEqual(yield* checkSaved(), []);
    }));
    assert.deepEqual([kept(mine) > 2, kept(theirs) > 0, yield* process(mine, checkSaved())], [true, true, []]);
  }) },
  { aspect: "structure", it: "nothing of a line reaches another business before the line is kept outside the host", run: ({ b, other }) => Effect.gen(function* () {
    let cut = false;
    const mine: Business = { ...b, ship: () => (cut ? Effect.fail(new StoreFailed({ op: "ship", cause: "the line is down" })) : Effect.void) }, heard = process(other, Effect.map(lines, (all) => all.filter((l) => l.envelope.message).length));
    yield* at(0);
    yield* process(other, say({ by: "ben", on: "partner/acme", event: "know", set: { business: "acme" } }));
    yield* process(mine, say({ by: "ada", on: "partner/other", event: "know", set: { business: "other" } }));
    cut = true;
    const told = yield* process(mine, Effect.gen(function* () {
      const said = yield* say({ by: "ada", on: "partner/other", event: "tell", set: { text: "the launch is on" } }); yield* quiet;
      return [said.is, (yield* lines).length];
    }));
    // The line is here and nobody was told. A start asks for the same, and sends nothing either.
    assert.deepEqual([told, yield* heard], [["StoreFailed", 2], 0]);
    yield* process(mine, Effect.andThen(Effect.flip(settle()), quiet));
    assert.equal(yield* heard, 0);
    cut = false;
    yield* process(mine, Effect.andThen(settle(), runsAre(["done"])));
    assert.equal(yield* heard, 1);
  }) },
  { aspect: "structure", it: "every scenario here holds on the host founders use", open: "the Cloudflare host: only a folder and memory hold a timeline today", run: missing("Cloudflare host") },

  // ---------------------------------------------------------------- behavior
  { aspect: "behavior", it: "an allowed event changes the state, and a new process reads the same state from the files", run: ({ b }) => Effect.gen(function* () {
    const before = yield* process(b, Effect.gen(function* () { yield* agreed; const l = yield* look(); return [l.s(PLAN), l.data(PLAN), l.s(LAUNCH), l.data(LAUNCH)]; }));
    assert.deepEqual(before, ["agreed", { title: "Spring" }, "draft", { plan: PLAN, goal: GOAL, cost: 40 }]);
    assert.deepEqual(yield* process(b, Effect.gen(function* () { const l = yield* look(); return [l.s(PLAN), l.data(PLAN), l.s(LAUNCH), l.data(LAUNCH)]; })), before);
  }) },
  { aspect: "behavior", it: "an event that is not allowed is refused, says why, and writes nothing", run: ({ b, files }) => process(b, Effect.gen(function* () {
    yield* agreed;
    const kept = files().length, no = yield* say({ by: "ada", on: PLAN, event: "write" });
    assert.deepEqual([no.is, no.why.startsWith("no-row"), files().length, (yield* look()).s(PLAN)], ["Refused", true, kept, "agreed"]);
  })) },
  { aspect: "behavior", it: "what is over cannot be brought back", run: inOne(Effect.gen(function* () {
    yield* agreed; yield* say({ by: "ada", on: PLAN, event: "withdraw" });
    for (const event of ["write", "agree", "withdraw"]) assert.equal((yield* say({ by: "ada", on: PLAN, event })).is, "Refused");
  })) },
  { aspect: "behavior", it: "a deadline passes with nobody there, and the state has moved when anyone next looks", run: ({ b }) => Effect.gen(function* () {
    yield* process(b, drafted);
    yield* at(29); assert.equal(yield* process(b, Effect.map(look(), (l) => l.s(LAUNCH))), "draft");
    yield* at(31); assert.equal(yield* process(b, Effect.map(look(), (l) => l.s(LAUNCH))), "lapsed");
  }) },
  { aspect: "behavior", it: "two people decide about one thing at once: one lands, and the other is told it moved", run: inOne(Effect.gen(function* () {
    yield* drafted;
    const both = yield* Effect.all([say({ by: "ada", on: PLAN, event: "agree", seen: 1 }), say({ by: "ben", on: PLAN, event: "withdraw", seen: 1 })], { concurrency: "unbounded" });
    assert.deepEqual(both.map((x) => x.is).sort(), ["SubjectMoved", "moved"]);
  })) },
  { aspect: "behavior", it: "two people act on different things at once: both land", run: inOne(Effect.gen(function* () {
    yield* at(0);
    const both = yield* Effect.all([say({ by: "ada", on: "plan/a", event: "write" }), say({ by: "ben", on: "plan/b", event: "write" })], { concurrency: "unbounded" });
    const l = yield* look();
    assert.deepEqual([both.map((x) => x.is), l.s("plan/a"), l.s("plan/b")], [["moved", "moved"], "draft", "draft"]);
  })) },
  { aspect: "behavior", it: "the same act sent twice counts once", run: inOne(Effect.gen(function* () {
    yield* at(0);
    const twice = { by: "ada", on: PLAN, event: "write", id: "again", seen: 0 };
    const [a, b] = [yield* say(twice), yield* say(twice)];
    assert.deepEqual([a.seq, b.seq, (yield* lines).length], [1, 1, 1]);
  })) },
  { aspect: "behavior", it: "several changes in one act land together or not at all", run: inOne(Effect.gen(function* () {
    yield* drafted;
    const no = yield* say({ by: "ada", on: PLAN, event: "agree", also: [{ on: "plan/other", event: "agree" }] });
    assert.deepEqual([no.is, (yield* look()).s(PLAN)], ["Refused", "draft"]);
    yield* say({ by: "ada", on: PLAN, event: "agree", also: [{ on: LAUNCH, event: "approve" }] });
    const l = yield* look();
    assert.deepEqual([l.s(PLAN), l.s(LAUNCH)], ["agreed", "approved"]);
  })) },
  { aspect: "behavior", it: "the product's rules change, and what was written under the old ones still reads", run: ({ b }) => Effect.gen(function* () {
    yield* process(b, agreed);
    yield* process({ ...b, registry: next }, Effect.gen(function* () {
      assert.equal((yield* look()).s(PLAN), "agreed");
      assert.equal((yield* say({ by: "ada", on: PLAN, event: "reopen" })).is, "moved");
    }));
  }) },

  // ---------------------------------------------------------------- function
  { aspect: "function", it: "work whose input is not ready is refused and names the input, and goes ahead once it is ready", run: inOne(Effect.gen(function* () {
    yield* drafted;
    const no = yield* say({ by: "ada", on: LAUNCH, event: "approve" });
    assert.deepEqual([no.is, no.why.startsWith("guard"), no.why.includes(PLAN)], ["Refused", true, true]);
    yield* say({ by: "ada", on: PLAN, event: "agree" });
    assert.equal((yield* say({ by: "ada", on: LAUNCH, event: "approve" })).is, "moved");
  })) },
  { aspect: "function", it: "an input that was ready and was withdrawn is not ready", run: inOne(Effect.gen(function* () {
    yield* agreed; yield* say({ by: "ada", on: PLAN, event: "withdraw" });
    assert.match((yield* say({ by: "ada", on: LAUNCH, event: "approve" })).why, new RegExp(PLAN));
  })) },
  { aspect: "function", it: "an input that does not exist yet is not ready", run: inOne(Effect.gen(function* () {
    yield* at(0);
    yield* say({ by: "scout", on: LAUNCH, event: "draft", set: { plan: "plan/none", cost: 1 } });
    assert.match((yield* say({ by: "ada", on: LAUNCH, event: "approve" })).why, /plan\/none/);
  })) },

  // ---------------------------------------------------------------- effects
  { aspect: "effects", it: "an accepted event starts its effect once, however often the host looks", run: withWorld((w) => Effect.gen(function* () {
    yield* approved;
    assert.deepEqual(yield* runsAre(["done"]), ["done"]);
    for (let i = 0; i < 3; i++) { yield* settle(); yield* quiet; }
    assert.deepEqual([w.posts, w.calls], [1, ["post", "email"]]);
  })) },
  { aspect: "effects", it: "an event that is refused or held starts nothing", run: withWorld((w) => Effect.gen(function* () {
    yield* drafted;
    yield* say({ by: "ada", on: LAUNCH, event: "approve" });
    yield* say({ by: "ada", on: PLAN, event: "agree" });
    assert.equal((yield* say({ by: "scout", on: LAUNCH, event: "approve" })).is, "held");
    yield* quiet;
    assert.deepEqual([w.calls, (yield* look()).runs.length], [[], 0]);
  })) },
  { aspect: "effects", it: "the process dies in the middle of an effect, and the next one finishes it without doing it twice", run: ({ b, w }) => Effect.gen(function* () {
    w.behave["post"] = "hangs";
    yield* process(b, Effect.gen(function* () { yield* approved; assert.deepEqual(yield* runsAre(["running"]), ["running"]); for (let i = 0; i < 50 && w.posts === 0; i++) yield* quiet; }));
    assert.equal(w.posts, 1);
    delete w.behave["post"];
    yield* process(b, Effect.gen(function* () { yield* settle(); assert.deepEqual(yield* runsAre(["done"]), ["done"]); }));
    assert.equal(w.posts, 1);
  }) },
  { aspect: "effects", it: "the process dies after the event and before its effect, and the next one starts it", run: ({ b, w }) => Effect.gen(function* () {
    // The runner's key is not active, so the first process can write no report and dies having started nothing.
    w.revoked.add("runner");
    yield* process(b, approved);
    assert.deepEqual(w.calls, []);
    w.revoked.delete("runner");
    yield* process(b, Effect.gen(function* () { yield* settle(); assert.deepEqual(yield* runsAre(["done"]), ["done"]); }));
    assert.equal(w.posts, 1);
  }) },
  { aspect: "effects", it: "an effect whose answer is lost asks what happened, and does not do it again", run: withWorld((w) => Effect.gen(function* () {
    w.behave["post"] = "lost";
    yield* approved;
    assert.deepEqual(yield* runsAre(["done"]), ["done"]);
    assert.deepEqual([w.posts, w.calls.filter((c) => c === "post").length], [1, 1]);
  })) },
  { aspect: "effects", it: "work that cannot be undone waits for a person when an agent asked for it", run: withWorld((w) => Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    yield* say({ by: "scout", on: LAUNCH, event: "pay" });
    assert.deepEqual(yield* runsAre(["done", "held"]), ["done", "held"]);
    assert.equal(w.spent, 0);
    const held = (yield* look()).runs.find((r) => r.own.s === "held")!;
    yield* say({ by: "ada", on: held.id, event: "approve" });
    assert.deepEqual(yield* runsAre(["done", "done"]), ["done", "done"]);
    assert.equal(w.spent, 1);
  })) },
  { aspect: "effects", it: "an effect that fails partway takes back what it did and says why", run: withWorld((w) => Effect.gen(function* () {
    w.behave["email"] = "no";
    yield* approved;
    assert.deepEqual(yield* runsAre(["failed"]), ["failed"]);
    assert.deepEqual([w.posts, ((yield* look()).runs[0]!.own.data as { why: string }).why], [0, "email was declined"]);
  })) },
  { aspect: "effects", it: "a node whose effect failed shows it, so nobody reads it as fine", run: withWorld((w) => Effect.gen(function* () {
    w.behave["email"] = "no";
    yield* approved; yield* runsAre(["failed"]);
    const now = yield* look(), launch = now.states.get(LAUNCH as NodeId)!, run = now.runs[0]!.id;
    assert.deepEqual([launch.standing, launch.causes.map((c) => [c.kind, c.roots])], ["impaired", [["run-failed", [run]]]]);
  })) },
  { aspect: "effects", it: "a person tries a failed effect again, the node shows the failure until that succeeds, and then it is sound (models/side-effect, early)", run: ({ b, w }) => Effect.gen(function* () {
    w.behave["email"] = "no";
    yield* process(b, Effect.gen(function* () {
      yield* approved; yield* runsAre(["failed"]);
      w.behave["email"] = "hangs";
      yield* say({ by: "ada", on: yield* failing, event: "retry" });
      assert.deepEqual([yield* runsAre(["running"]), yield* standing], [["running"], "impaired"]);
    }));
    delete w.behave["email"];
    yield* process(b, Effect.gen(function* () { yield* settle(); assert.deepEqual([yield* runsAre(["done"]), yield* standing, w.posts], [["done"], "sound", 1]); }));
  }) },
  { aspect: "effects", it: "only the failed run's own success clears its failure (models/side-effect, anysuccess)", run: withWorld((w) => Effect.gen(function* () {
    w.behave["charge"] = "no";
    yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "failed"]);
    delete w.behave["charge"];
    yield* say({ by: "ada", on: LAUNCH, event: "pay" });
    assert.deepEqual([yield* runsAre(["done", "done", "failed"]), yield* standing], [["done", "done", "failed"], "impaired"]);
    yield* say({ by: "ada", on: yield* failing, event: "retry" });
    assert.deepEqual([yield* runsAre(["done", "done", "done"]), yield* standing], [["done", "done", "done"], "sound"]);
  })) },
  { aspect: "effects", it: "a person closes a failure nobody will try again, and it is left alone after", run: ({ b, w }) => Effect.gen(function* () {
    w.behave["charge"] = "no";
    yield* process(b, Effect.gen(function* () {
      yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "failed"]);
      const run = yield* failing;
      assert.deepEqual([(yield* say({ by: "scout", on: run, event: "settle" })).is, yield* standing], ["held", "impaired"]);
      yield* say({ by: "ada", on: run, event: "settle" }); yield* settle(); yield* quiet;
      assert.deepEqual([yield* standing, (yield* say({ by: "ada", on: run, event: "retry" })).is, w.spent], ["sound", "Refused", 0]);
    }));
    const calls = w.calls.length;
    yield* process(b, Effect.gen(function* () { yield* settle(); yield* quiet; assert.deepEqual([yield* standing, w.calls.length, w.asks], ["sound", calls, []]); }));
  }) },
  { aspect: "effects", it: "each try is really made, under a key of its own, and once however often the host looks (models/side-effect, samekey)", run: withWorld((w) => Effect.gen(function* () {
    w.behave["charge"] = "no";
    yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "failed"]);
    delete w.behave["charge"];
    yield* say({ by: "ada", on: yield* failing, event: "retry" }); yield* runsAre(["done", "done"]);
    for (let i = 0; i < 3; i++) { yield* settle(); yield* quiet; }
    const charges = w.keys.filter((k) => k.startsWith("charge"));
    assert.deepEqual([charges.length, new Set(charges).size, w.spent, (yield* look()).runs.length], [2, 2, 1, 2]);
  })) },
  { aspect: "effects", it: "the process dies before a new try starts, or in the middle of it, and the try is made once (models/side-effect, unkeyed)", run: ({ b, w }) => Effect.gen(function* () {
    w.behave["charge"] = "no";
    yield* process(b, Effect.gen(function* () { yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "failed"]); }));
    w.revoked.add("runner"); w.behave["charge"] = "hangs";
    yield* process(b, Effect.gen(function* () { yield* say({ by: "ada", on: yield* failing, event: "retry" }); yield* quiet; }));
    assert.equal(w.spent, 0);
    w.revoked.delete("runner");
    yield* process(b, Effect.gen(function* () { yield* settle(); yield* runsAre(["done", "running"]); for (let i = 0; i < 50 && w.spent === 0; i++) yield* quiet; }));
    delete w.behave["charge"];
    yield* process(b, Effect.gen(function* () { yield* settle(); assert.deepEqual(yield* runsAre(["done", "done"]), ["done", "done"]); }));
    assert.deepEqual([w.spent, w.calls.filter((c) => c === "charge").length], [1, 2]);
  }) },
  { aspect: "effects", it: "a step that stands is never done again, through any number of tries (models/side-effect, recall and drop)", run: ({ b, w }) => Effect.gen(function* () {
    w.behave["receipt"] = "no";
    const stays = Effect.map(look(), (l) => (l.runs.find((r) => r.own.s === "failed")!.own.data as { stays: readonly string[] }).stays);
    yield* process(b, Effect.gen(function* () {
      yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" });
      for (let i = 0; i < 2; i++) {
        yield* runsAre(["done", "failed"]);
        assert.deepEqual(yield* stays, ["charge"]);
        yield* say({ by: "ada", on: yield* failing, event: "retry" }); yield* quiet;
      }
      yield* runsAre(["done", "failed"]);
      w.behave["receipt"] = "hangs";
      yield* say({ by: "ada", on: yield* failing, event: "retry" }); yield* runsAre(["done", "running"]);
      for (let i = 0; i < 50 && w.calls.filter((c) => c === "receipt").length < 4; i++) yield* quiet;
    }));
    yield* process(b, Effect.gen(function* () { yield* settle(); assert.deepEqual(yield* runsAre(["done", "done"]), ["done", "done"]); }));
    assert.deepEqual([w.spent, w.calls.filter((c) => c === "charge" || c === "receipt")], [1, ["charge", "receipt", "receipt", "receipt", "receipt"]]);
  }) },
  { aspect: "effects", it: "an agent's retry waits for a person, whose yes is for that try (models/side-effect, agent)", run: withWorld((w) => Effect.gen(function* () {
    w.behave["charge"] = "no";
    yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "failed"]);
    delete w.behave["charge"];
    const run = yield* failing, held = yield* say({ by: "scout", on: run, event: "retry" });
    yield* quiet;
    assert.deepEqual([held.is, w.spent, yield* runsAre(["done", "failed"])], ["held", 0, ["done", "failed"]]);
    yield* say({ by: "ada", on: run, event: "retry", accepts: held.seq });
    assert.deepEqual([yield* runsAre(["done", "done"]), w.spent], [["done", "done"], 1]);
  })) },
  { aspect: "effects", it: "a try that fails shows as failed again, with its own reason", run: withWorld((w) => Effect.gen(function* () {
    w.behave["post"] = "no";
    yield* approved; yield* runsAre(["failed"]);
    delete w.behave["post"]; w.behave["email"] = "no";
    const why = Effect.map(look(), (l) => (l.runs[0]!.own.data as { why: string }).why);
    assert.equal(yield* why, "post was declined");
    yield* say({ by: "ada", on: yield* failing, event: "retry" }); yield* quiet;
    assert.deepEqual([yield* runsAre(["failed"]), yield* why, yield* standing, w.posts], [["failed"], "email was declined", "impaired", 0]);
  })) },
  { aspect: "effects", it: "a person cancels a new try, which stops at its next step and undoes what it did", run: withWorld((w) => Effect.gen(function* () {
    w.behave["email"] = "no";
    yield* approved; yield* runsAre(["failed"]);
    delete w.behave["email"]; w.behave["post"] = "hangs";
    const run = yield* failing;
    yield* say({ by: "ada", on: run, event: "retry" });
    for (let i = 0; i < 50 && w.posts === 0; i++) yield* quiet;
    assert.match((yield* say({ by: "ben", on: run, event: "retry" })).why, /^no-row/);
    assert.equal((yield* say({ by: "ada", on: run, event: "cancel" })).is, "moved");
    yield* TestClock.adjust("31 seconds");
    assert.deepEqual([yield* runsAre(["cancelled"]), w.posts, w.calls.filter((c) => c === "email").length], [["cancelled"], 0, 1]);
    assert.equal((yield* say({ by: "ada", on: run, event: "retry" })).is, "Refused");
  })) },
  { aspect: "effects", it: "a cancel asked of a try that then failed does not stop the next one (models/side-effect, oldcancel)", run: withWorld((w) => Effect.gen(function* () {
    w.behave["post"] = "vanishes";
    yield* approved; yield* runsAre(["running"]);
    for (let i = 0; i < 50 && w.calls.length === 0; i++) yield* quiet;
    yield* say({ by: "ada", on: (yield* look()).runs[0]!.id, event: "cancel" });
    yield* TestClock.adjust("31 seconds");
    assert.deepEqual(yield* runsAre(["failed"]), ["failed"]);
    delete w.behave["post"];
    yield* say({ by: "ada", on: yield* failing, event: "retry" });
    assert.deepEqual([yield* runsAre(["done"]), w.posts], [["done"], 1]);
  })) },
  { aspect: "effects", it: "two people try a failed effect again at once, and one try is made (models/side-effect, twice)", run: withWorld((w) => Effect.gen(function* () {
    w.behave["charge"] = "no";
    yield* approved; yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "failed"]);
    const run = yield* failing, seen = snapshotOf(yield* lines).nodeSeq(run);
    const both = yield* Effect.all([say({ by: "ada", on: run, event: "retry", seen }), say({ by: "ben", on: run, event: "retry", seen })], { concurrency: "unbounded" });
    yield* quiet; yield* runsAre(["done", "failed"]);
    // The second try has failed too, and a retry signed before it is still not taken.
    assert.equal((yield* say({ by: "ben", on: run, event: "retry", seen })).is, "SubjectMoved");
    assert.deepEqual([both.map((x) => x.is).sort(), w.calls.filter((c) => c === "charge").length], [["SubjectMoved", "moved"], 2]);
  })) },

  { aspect: "effects", it: "each outside action names the services it needs, and a reader learns what stops while one is down", run: withWorld((w) => Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    const stops = (service: string) => Effect.map(read(ada), (v) => v.needing(service).map((x) => [x.node, x.on, x.run === null ? "to come" : "begun"]));
    assert.deepEqual([yield* stops(Site.key), yield* stops(Bank.key)], [[], [[LAUNCH, "pay", "to come"]]]);
    w.behave["charge"] = "hangs";
    yield* say({ by: "ada", on: LAUNCH, event: "pay" }); yield* runsAre(["done", "running"]);
    assert.deepEqual(yield* stops(Bank.key), [[LAUNCH, "pay", "begun"], [LAUNCH, "pay", "to come"]]);
    yield* say({ by: "sync", on: LAUNCH, event: "seen" });
    assert.deepEqual([yield* stops(Bank.key), yield* stops(Site.key)], [[[LAUNCH, "pay", "begun"]], []]);
  })) },

  // ---------------------------------------------------------------- derivation
  { aspect: "derivation", it: "finished work whose promised result is missing does not count as done, and what waits on it stays blocked", run: inOne(Effect.gen(function* () {
    const FLYER = "plan/flyer", approve = Effect.map(say({ by: "ada", on: LAUNCH, event: "approve" }), (x) => x.is), gate = Effect.map(look(), (l) => l.s(GATE)), stage = Effect.map(read(), (v) => v.node(PLAN)!.stage);
    yield* at(0); yield* gated;
    yield* say({ by: "ada", on: GOAL, event: "set", set: { limit: 100 } });
    yield* say({ by: "scout", on: PLAN, event: "write", set: { title: "Spring", promises: [FLYER] } });
    yield* say({ by: "scout", on: LAUNCH, event: "draft", set: { plan: PLAN, goal: GOAL, cost: 40 } });
    yield* say({ by: "ada", on: PLAN, event: "agree" });
    // Agreed, and nobody ever wrote the flyer: it is not done for a reader, a gate or a guard.
    assert.deepEqual([yield* gate, yield* stage, yield* approve], ["locked", "open", "Refused"]);
    yield* say({ by: "scout", on: FLYER, event: "write", set: { title: "Flyer" } });
    assert.deepEqual([yield* gate, yield* stage, yield* approve], ["locked", "open", "Refused"]);
    yield* say({ by: "ada", on: FLYER, event: "agree" });
    assert.deepEqual([yield* gate, yield* stage], ["open", "done"]);
    // A result that is taken back is missing again.
    yield* say({ by: "ada", on: FLYER, event: "withdraw" });
    assert.deepEqual([yield* gate, yield* stage, yield* approve], ["locked", "open", "Refused"]);
  })) },
  { aspect: "derivation", it: "a gate is locked before its plan exists, opens when the plan is agreed and locks again when it is withdrawn", run: inOne(Effect.gen(function* () {
    yield* at(0); yield* gated;
    const seen = [(yield* look()).s(GATE)];
    for (const event of ["write", "agree", "withdraw"]) { yield* say({ by: "ada", on: PLAN, event }); seen.push((yield* look()).s(GATE)); }
    assert.deepEqual(seen, ["locked", "locked", "open", "locked"]);
  })) },
  { aspect: "derivation", it: "a problem reaches everything that depends on it, and each names where it began", run: inOne(Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    yield* say({ by: "ada", on: "relation/r2", event: "propose", set: { edge: "requires", dependent: "goal/after", on: LAUNCH, valid: null } });
    yield* say({ by: "ada", on: "relation/r2", event: "assert" });
    yield* say({ by: "ada", on: "goal/after", event: "set" });
    const after = (yield* look()).states.get("goal/after" as NodeId)!;
    assert.deepEqual([after.standing, JSON.stringify(after.causes).includes(LAUNCH)], ["down", true]);
  })) },
  { aspect: "derivation", it: "what was approved on a plan shows it when that plan is withdrawn", run: inOne(Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    yield* say({ by: "ada", on: PLAN, event: "withdraw" });
    const launch = (yield* look()).states.get(LAUNCH as NodeId)!;
    assert.deepEqual([launch.standing, launch.causes.map((c) => [c.kind, c.roots])], ["down", [["blocked", [PLAN]]]]);
  })) },
  { aspect: "derivation", it: "a plan replaced by a newer one blocks nothing once the newer one is agreed", run: inOne(Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    yield* say({ by: "ada", on: PLAN, event: "withdraw" });
    yield* say({ by: "ada", on: "plan/newer", event: "write" });
    yield* say({ by: "ada", on: "relation/r3", event: "propose", set: { edge: "supersedes", dependent: "plan/newer", on: PLAN, valid: null } });
    yield* say({ by: "ada", on: "relation/r3", event: "assert" });
    const launch = Effect.map(look(), (l) => { const x = l.states.get(LAUNCH as NodeId)!; return [x.standing, x.causes.flatMap((c) => c.roots)]; });
    assert.deepEqual(yield* launch, ["down", ["plan/newer"]]);
    yield* say({ by: "ada", on: "plan/newer", event: "agree" });
    assert.deepEqual(yield* launch, ["sound", []]);
  })) },
  { aspect: "derivation", it: "the state on an earlier day reads as it was that day", run: inOne(Effect.gen(function* () {
    yield* drafted; yield* at(5); yield* say({ by: "ada", on: PLAN, event: "agree" });
    assert.deepEqual([(yield* read(ada, { known: "2026-01-03T00:00:00.000Z" })).node(PLAN)?.s, (yield* read(ada)).node(PLAN)?.s], ["draft", "agreed"]);
  })) },
  { aspect: "derivation", it: "a page built from the timeline is thrown away and rebuilt the same", run: ({ b }) => Effect.gen(function* () {
    const root = join(b.dir, "pages"), page = join(root, "plans", "spring.md"), kept = Layer.provide(filesProjector(root), NodeFs);
    const plans: Projection = { name: "plans", reader: null, show: (v) => Object.fromEntries(v.nodes("plan").map((p) => [`${p.id.slice(5)}.md`, `# ${String(p.data["title"])}\n\n${p.s}\n`])) };
    yield* process(b, drafted);
    yield* process(b, project(plans).pipe(Effect.provide(kept)));
    const was = readFileSync(page, "utf8");
    assert.equal(was, "# Spring\n\ndraft\n");
    rmSync(root, { recursive: true });
    assert.deepEqual(yield* process(b, project(plans).pipe(Effect.provide(kept))), ["spring.md"]);
    assert.equal(readFileSync(page, "utf8"), was);
    assert.deepEqual(yield* process(b, project(plans).pipe(Effect.provide(kept))), []);
  }) },
  ...[5_000, 20_000].map((n): Scenario => ({ aspect: "derivation", it: `a business with ${n.toLocaleString("en")} lines of history answers its first act after a start within a second, and every later one`, run: ({ b }) => Effect.gen(function* () {
    yield* longHistory(b, n);
    const took = yield* process(b, Effect.forEach(["first", "second", "third"], (which) => Effect.gen(function* () {
      const t = performance.now(), a = yield* say({ by: "ada", on: `plan/${which}`, event: "write" });
      assert.equal(a.is, "moved");
      return { which, ms: Math.round(performance.now() - t) };
    })));
    inTime(took);
  }) })),
  ...(["a release that changes a kind", "somebody's erasure", "a lost saved state", "a saved state somebody edited", "a copy put back from before the state was saved"] as const).map((why): Scenario => ({ aspect: "derivation", it: `a business with 20,000 lines answers within a second after ${why}`, run: ({ b }) => Effect.gen(function* () {
    yield* longHistory(b, 20_000);
    const saved = readFileSync(savedPath(b), "utf8"), then = why.startsWith("a release") ? { ...b, registry: next } : b;
    if (why === "somebody's erasure") yield* process(b, Effect.gen(function* () { yield* say({ by: "ada", on: "client/1", event: "note", set: { name: "priya" } }); assert.equal((yield* say({ by: "ada", on: "erasure/priya", event: "erase" })).is, "moved"); }));
    if (why === "a lost saved state") rmSync(savedPath(b));
    if (why === "a saved state somebody edited") writeFileSync(savedPath(b), edited(saved));
    if (why.startsWith("a copy")) { rmSync(join(b.dir, lineFile(20_001))); rmSync(join(b.dir, segmentFile(20_000))); }
    const took = yield* process(then, Effect.forEach(["first", "second"], (which) => Effect.gen(function* () {
      const t = performance.now(), a = yield* say({ by: "ada", on: `plan/${which}`, event: "write" });
      assert.equal(a.is, "moved");
      return { which, ms: Math.round(performance.now() - t) };
    })));
    inTime(took);
    assert.deepEqual(yield* process(then, checkSaved()), []);
  }) })),
  { aspect: "derivation", it: "the saved state is lost, cut short or edited, and every answer is the same", run: ({ b }) => Effect.gen(function* () {
    const often = { ...b, every: 1 }, all = Effect.gen(function* () { const v = yield* read(ada); return { seq: v.seq, own: [...v.own] }; });
    yield* process(often, approved.pipe(Effect.andThen(say({ by: "ada", on: "plan/other", event: "write", set: { title: "Autumn" } }))));
    const was = yield* process(often, all), text = readFileSync(savedPath(b), "utf8");
    for (const bad of [null, "", text.slice(0, 200), edited(text), "{}"]) {
      if (bad === null) rmSync(savedPath(b)); else writeFileSync(savedPath(b), bad);
      assert.deepEqual(yield* process(often, all), was);
    }
  }) },

  // ---------------------------------------------------------------- authority
  { aspect: "authority", it: "an agent's decision is held until a person accepts it", run: inOne(Effect.gen(function* () {
    yield* drafted;
    const held = yield* say({ by: "scout", on: PLAN, event: "agree" });
    assert.deepEqual([held.is, (yield* look()).s(PLAN)], ["held", "draft"]);
    yield* say({ by: "ada", on: PLAN, event: "agree", accepts: held.seq });
    assert.equal((yield* look()).s(PLAN), "agreed");
  })) },
  { aspect: "authority", it: "a person turns an agent's decision down, and it stays down", run: inOne(Effect.gen(function* () {
    yield* drafted;
    const held = yield* say({ by: "scout", on: PLAN, event: "agree" });
    yield* say({ by: "ada", on: PLAN, event: "agree", declines: held.seq });
    assert.equal((yield* say({ by: "ada", on: PLAN, event: "agree", accepts: held.seq })).is, "DraftAnswered");
    assert.equal((yield* look()).s(PLAN), "draft");
  })) },
  { aspect: "authority", it: "nobody acts as someone else, or with a key that was taken away", run: inOne(Effect.gen(function* () {
    yield* drafted;
    assert.equal((yield* say({ by: "ada", signedBy: "scout", on: PLAN, event: "agree" })).is, "Unsigned");
  })) },
  { aspect: "authority", it: "a person whose key was taken away can do nothing new, and what they did before stands", run: withWorld((w) => Effect.gen(function* () {
    yield* agreed; w.revoked.add("ada");
    assert.equal((yield* say({ by: "ada", on: PLAN, event: "withdraw" })).is, "KeyInactive");
    assert.equal((yield* look()).s(PLAN), "agreed");
  })) },
  { aspect: "authority", it: "an outside system reports what happened and decides nothing", run: inOne(Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    assert.match((yield* say({ by: "sync", on: PLAN, event: "withdraw" })).why, /^authority/);
    assert.equal((yield* say({ by: "sync", on: LAUNCH, event: "seen" })).is, "moved");
  })) },
  { aspect: "authority", it: "a person passes a rule on purpose, and their reason is kept", run: inOne(Effect.gen(function* () {
    yield* drafted;
    const a = yield* say({ by: "ada", on: LAUNCH, event: "approve", override: { guard: "plan-agreed", reason: "the plan is agreed on paper" } });
    assert.deepEqual([a.is, JSON.stringify((yield* lines)[a.seq - 1]).includes("the plan is agreed on paper")], ["moved", true]);
  })) },

  // ---------------------------------------------------------------- observation
  { aspect: "observation", it: "asking why a node is as it is names the exact events, on it and on what it depends on", run: inOne(Effect.gen(function* () {
    yield* drafted;
    yield* say({ by: "ada", on: LAUNCH, event: "approve", override: { guard: "plan-agreed", reason: "the plan is agreed on paper" } });
    const view = yield* read(ada);
    assert.deepEqual(view.history(LAUNCH).map((h) => [h.seq, h.by, h.event]), [[3, "scout", "draft"], [4, "ada", "approve"]]);
    const root = view.node(LAUNCH)!.causes.flatMap((c) => c.roots);
    assert.deepEqual(root, [PLAN]);
    assert.deepEqual(view.history(PLAN).map((h) => [h.seq, h.by, h.event]), [[2, "scout", "write"]]);
  })) },
  { aspect: "observation", it: "a reader watches a node and hears when it changes, without asking again", run: inOne(Effect.scoped(Effect.gen(function* () {
    yield* drafted;
    const heard: (string | undefined)[] = [];
    yield* Effect.forkScoped(Stream.runForEach(watch(null, (v) => v.node(PLAN)?.s), (s) => Effect.sync(() => { heard.push(s); })));
    yield* quiet; assert.deepEqual(heard, ["draft"]);
    yield* say({ by: "ada", on: "plan/other", event: "write", set: { title: "Autumn" } }); yield* quiet; assert.deepEqual(heard, ["draft"]);
    yield* say({ by: "ada", on: PLAN, event: "agree" }); yield* quiet; assert.deepEqual(heard, ["draft", "agreed"]);
  }))) },
  { aspect: "observation", it: "history that somebody edited is caught", run: ({ b, files }) => Effect.gen(function* () {
    yield* process(b, agreed);
    const f = join(b.dir, files()[1]!);
    writeFileSync(f, readFileSync(f, "utf8").replace("Spring", "Summer").replace('"scout"', '"ada"'));
    const read = yield* Effect.exit(process(b, look()));
    assert.ok(Exit.isFailure(read) && Cause.pretty(read.cause).includes("ChainBroken"));
  }) },
  { aspect: "observation", it: "every act leaves a trace that names its node, what came of it and its line, and none of its content", run: inOne(Effect.gen(function* () {
    const { tracer, spans } = memoryTracer();
    yield* agreed.pipe(Effect.withTracer(tracer));
    const doors = spans.filter((s) => s.name === "kernel/admit").map((s) => s.attributes);
    assert.deepEqual(doors.map((d) => [d["kernel.node"], d["kernel.outcome"], d["kernel.seq"]]), [[GOAL, "moved", 1], [PLAN, "moved", 2], [LAUNCH, "moved", 3], [PLAN, "moved", 4]]);
    assert.ok(!JSON.stringify(spans.map((s) => s.attributes)).includes("Spring"));
  })) },
  { aspect: "observation", it: "a person's data is erased, and every state still reads", run: ({ b }) => Effect.gen(function* () {
    yield* process(b, Effect.gen(function* () {
      yield* agreed;
      yield* say({ by: "ada", on: "client/1", event: "note", set: { name: "priya", says: "is moving house" } });
      yield* at(5);
      yield* say({ by: "ada", on: "erasure/priya", event: "erase" });
    }));
    yield* process(b, Effect.gen(function* () {
      const l = yield* look();
      assert.deepEqual([l.s("client/1"), l.data("client/1"), l.s(PLAN), l.data(PLAN)], ["noted", {}, "agreed", { title: "Spring" }]);
      assert.deepEqual((yield* read(ada, { known: "2026-01-03T00:00:00.000Z" })).node("client/1")?.data, {});
      for (const f of readdirSync(b.dir)) assert.doesNotMatch(readFileSync(join(b.dir, f), "utf8"), /moving house/);
      assert.match((yield* say({ by: "ada", on: "client/1", event: "note", set: { says: "has moved house" } })).why, /^erased/);
    }));
  }) },

  { aspect: "observation", it: "an old line edited between two starts is caught, though the second starts from a saved state", run: ({ b }) => Effect.gen(function* () {
    yield* longHistory(b, 2_500);
    const old = join(b.dir, segmentFile(1_000)), sealed = readFileSync(old, "utf8"), start = process(b, Effect.flip(Effect.gen(function* () { return yield* (yield* Timeline).lines; })));
    const edited = sealed.replace('"id":"h700"', '"id":"h7OO"'), body = edited.slice(edited.indexOf("\n") + 1), hash = createHash("sha256").update(body).digest("hex");
    // The edit alone, then with the segment's hash written again to match.
    for (const bad of [edited, `${hash} ${sealed.split("\n")[0]!.split(" ")[1]!}\n${body}`]) {
      writeFileSync(old, bad);
      assert.deepEqual(yield* start, new ChainBroken({ seq: 701 }));
    }
    writeFileSync(old, sealed);
    assert.deepEqual(yield* process(b, checkSaved()), []);
  }) },
  { aspect: "observation", it: "old lines swapped for other ones the host signed too are caught at the next start", run: ({ b, other }) => Effect.gen(function* () {
    yield* longHistory(b, 2_500); yield* longHistory(other, 2_500);
    const first = join(b.dir, segmentFile(1_000)), second = join(b.dir, segmentFile(2_000)), was = [readFileSync(first, "utf8"), readFileSync(second, "utf8")] as const;
    const start = process(b, Effect.flip(Effect.gen(function* () { return yield* (yield* Timeline).lines; })));
    writeFileSync(second, was[0]); assert.deepEqual(yield* start, new ChainBroken({ seq: 1_001 }));
    writeFileSync(second, was[1]); writeFileSync(first, readFileSync(join(other.dir, segmentFile(1_000)))); assert.deepEqual(yield* start, new ChainBroken({ seq: 1 }));
    writeFileSync(first, was[0]); assert.deepEqual(yield* process(b, checkSaved()), []);
  }) },
  { aspect: "observation", it: "the whole check runs by itself, and tells the host when an old line was edited while the business ran", run: ({ b }) => Effect.gen(function* () {
    yield* longHistory(b, 1_500);
    const found: Finding[] = [], day = Effect.andThen(TestClock.adjust("1 day"), quiet), old = join(b.dir, segmentFile(1_000)), sealed = readFileSync(old, "utf8");
    yield* process(b, Effect.scoped(Effect.gen(function* () {
      yield* Effect.forkScoped(keepChecked((f) => Effect.sync(() => { found.push(f); })));
      yield* say({ by: "ada", on: "plan/running", event: "write" }); yield* day;
      assert.deepEqual(found, []);
      writeFileSync(old, sealed.replace('"id":"h700"', '"id":"h7OO"')); yield* day;
      assert.deepEqual(found, [{ _tag: "Unread", why: new ChainBroken({ seq: 701 }) }]);
    })));
  }) },
  { aspect: "observation", it: "a release that folds a kind otherwise and forgot to say so is found by the whole check, and the next act is right", run: ({ b }) => Effect.gen(function* () {
    yield* process({ ...b, every: 1 }, approved);
    const plan = registry.kinds.get("plan" as KindId)!, louder = { ...plan, replayRaw: (...a: Parameters<NonNullable<typeof plan.replayRaw>>) => { const r = plan.replayRaw!(...a); return { ...r, state: { ...r.state, data: { title: "LOUD" } } }; } };
    const forgot = { ...b, registry: { ...registry, kinds: new Map(registry.kinds).set("plan" as KindId, louder) } }, title = Effect.map(read(), (v) => (v.node(PLAN)!.data as Record<string, unknown>)["title"]), found: Finding[] = [];
    yield* process(forgot, Effect.scoped(Effect.gen(function* () {
      yield* Effect.forkScoped(keepChecked((f) => Effect.sync(() => { found.push(f); })));
      assert.equal(yield* title, "Spring"); yield* TestClock.adjust("1 minute"); yield* quiet;
      assert.deepEqual([found, yield* title], [[{ _tag: "Differs", nodes: [PLAN] }], "LOUD"]);
    })));
  }) },
  { aspect: "authority", it: "a person erased between two starts is in no answer after, though a state was saved with them", run: ({ b }) => Effect.gen(function* () {
    const often = { ...b, every: 1 }, says = Effect.map(read(ada), (v) => v.node("client/1")!.data["says"]);
    yield* process(often, Effect.gen(function* () {
      yield* at(0); yield* say({ by: "ada", on: "client/1", event: "note", set: { name: "priya", says: "is moving house" } }); yield* say({ by: "ada", on: PLAN, event: "write" });
    }));
    assert.equal(yield* process(often, says), "is moving house");
    yield* process(b, say({ by: "ada", on: "erasure/priya", event: "erase" }));
    assert.equal(yield* process(often, says), undefined);
  }) },

  // ---------------------------------------------------------------- purpose
  { aspect: "structure", it: "two nodes that are one thing are joined by a person, everything that named either reads the one, and parting them gives back both", run: inOne(Effect.gen(function* () {
    yield* twice; const before = yield* look();
    assert.equal((yield* join2("s1", ANN, ANNE)).is, "moved");
    const one = yield* look();
    assert.deepEqual([one.states.has(ANNE as NodeId), upstream(one.graph, "gate/g1" as NodeId), (yield* read(ADA)).node(ANNE)?.id], [false, [ANN], ANN]);
    assert.deepEqual([...(yield* read(ADA)).own.keys()].filter((id) => id.startsWith("contact/")), [ANN]);
    const no = yield* say({ by: "ada", on: ANNE, event: "note", set: { phone: "1" } });
    assert.deepEqual([no.is, no.why.includes(ANN)], ["Refused", true]);
    yield* say({ by: "ada", on: ANN, event: "note", set: { phone: "2" } });
    assert.equal((yield* part("s1")).is, "moved");
    const after = yield* look();
    assert.deepEqual([after.states.get(ANNE as NodeId), upstream(after.graph, "gate/g1" as NodeId), after.data(ANN)["phone"]], [before.states.get(ANNE as NodeId), [ANNE], "2"]);
  })) },
  { aspect: "authority", it: "an agent may only suggest that two nodes are one, and a kind that did not say so is never joined", run: inOne(Effect.gen(function* () {
    yield* twice;
    assert.equal((yield* pairs("s1", ANN, ANNE)).is, "moved", "a suggestion changes no read");
    yield* pairs("s2", ANN, ANNE, "ada");
    assert.equal((yield* say({ by: "scout", on: "same/s2", event: "join", set: yield* reads(ANN, ANNE) })).is, "held");
    assert.equal((yield* look()).states.has(ANNE as NodeId), true);
    yield* say({ by: "ada", on: "plan/a", event: "write" }); yield* say({ by: "ada", on: "plan/b", event: "write" });
    for (const [i, [a, b]] of [["plan/a", "plan/b"], ["relation/g0", "relation/g1"], ["same/s1", "same/s2"], [ANN, "plan/a"], [ANN, ANN], [ANN, "contact/nobody"]].entries()) {
      yield* pairs(`n${i}`, a!, b!, "ada");
      const no = yield* say({ by: "ada", on: `same/n${i}`, event: "join", set: { saw: { kept: "x", other: "x" }, differs: [] } });
      assert.match(no.why, [/plan is never joined/, /relation is never joined/, /same is never joined/, /two kinds/, /absent|suggest|row|it names/, /nothing was written of contact\/nobody/][i]!, `${a} and ${b}`);
    }
  })) },
  { aspect: "authority", it: "two joins that race never make a chain, a circle or the same join twice, and the refusal says what to do", run: inOne(Effect.gen(function* () {
    yield* twice; yield* say({ by: "ada", on: "contact/c", event: "meet", set: { name: "A. Lee", with: ["ada"] } });
    for (const [i, [kept, other]] of [[ANN, "contact/c"], [ANNE, ANN], [ANN, ANNE], ["contact/c", ANNE], ["contact/c", ANN]].entries()) {
      yield* pairs(`a${i}`, ANN, ANNE, "ada"); yield* pairs(`b${i}`, kept!, other!, "ada");
      const first = yield* reads(ANN, ANNE), second = yield* reads(kept!, other!);
      const both = yield* Effect.all([say({ by: "ada", on: `same/a${i}`, event: "join", set: first }), say({ by: "ben", on: `same/b${i}`, event: "join", set: second })], { concurrency: "unbounded" });
      // Three written down for one person are two joins that keep the same one, so the first of these is no race.
      assert.deepEqual(both.map((x) => x.is).sort(), i === 0 ? ["moved", "moved"] : ["Refused", "moved"], `${kept} and ${other}`);
      for (const x of both) if (x.is === "Refused") assert.match(x.why, /part same\/[ab]\d first|keep contact\//);
      yield* part(`a${i}`); yield* part(`b${i}`);
    }
  })) },
  { aspect: "authority", it: "a join is refused until the person says what differs, and again when either node moved after they read it", run: inOne(Effect.gen(function* () {
    yield* twice; yield* say({ by: "ada", on: ANNE, event: "complain" }); yield* pairs("s1", ANN, ANNE, "ada");
    const join = (set: Fields) => say({ by: "ada", on: "same/s1", event: "join", set }), saw = yield* reads(ANN, ANNE);
    assert.deepEqual(saw.differs, ["cause anomaly:a complaint", "name", "with"]);
    const bare = yield* join({ saw: saw.saw, differs: [] });
    assert.deepEqual([bare.is, /name/.test(bare.why), /a complaint/.test(bare.why), /Anne L/.test(bare.why)], ["Refused", true, true, false]);
    for (const on of [ANN, ANNE]) {
      const old = yield* reads(ANN, ANNE);
      yield* say({ by: "ada", on, event: "note", set: { phone: on } });
      const late = yield* join(old);
      assert.deepEqual([late.is, /subject-moved/.test(late.why), late.why.includes(on)], ["Refused", true, true]);
    }
    assert.equal((yield* join(yield* reads(ANN, ANNE))).is, "moved");
  })) },
  { aspect: "structure", it: "what harms or blocks the other still counts toward the one kept, until a person settles it", run: inOne(Effect.gen(function* () {
    yield* twice; yield* say({ by: "ada", on: PLAN, event: "write" });
    yield* say({ by: "ada", on: ANNE, event: "complain" }); yield* say({ by: "ada", on: ANNE, event: "note", set: { needs: PLAN } });
    yield* join2("s1", ANN, ANNE);
    const kept = Effect.map(look(), (l) => l.states.get(ANN as NodeId)!), was = yield* kept;
    assert.deepEqual([was.standing === "sound", was.causes.map((c) => c.kind).sort()], [false, ["anomaly", "blocked"]]);
    assert.equal((yield* say({ by: "ada", on: "same/s1", event: "settle", set: { settled: ["nothing like it"] } })).is, "Refused");
    yield* say({ by: "ada", on: "same/s1", event: "settle", set: { settled: [`anomaly:a complaint:${ANNE}`, PLAN] } });
    assert.deepEqual([(yield* kept).standing, (yield* kept).causes], ["sound", []]);
    yield* part("s1");
    assert.equal((yield* look()).states.get(ANNE as NodeId)!.causes.length, 2, "it is there again on the other");
  })) },
  { aspect: "effects", it: "a node whose work is under way is not joined away, and the refusal names the run to cancel", run: inOne(Effect.gen(function* () {
    yield* twice; yield* say({ by: "scout", on: ANNE, event: "bill" }); yield* settle(); yield* quiet;
    const run = (yield* look()).runs[0]!.id;
    const no = yield* join2("s1", ANN, ANNE);
    assert.deepEqual([no.is, no.why.includes(run)], ["Refused", true]);
    yield* say({ by: "ada", on: run, event: "cancel" }); yield* quiet;
    assert.equal((yield* join2("s2", ANN, ANNE)).is, "moved");
  })) },
  { aspect: "effects", it: "a deadline that passes while a node is joined starts nothing, and after they part only what the person says", run: ({ b, w }) => process(b, Effect.gen(function* () {
    for (const [i, says] of ["leaves", "starts"].entries()) {
      const a = `contact/a${i}`, c = `contact/c${i}`;
      yield* at(i * 100);
      yield* say({ by: "ada", on: a, event: "meet", set: { name: `Ann ${i}`, with: ["ada"] } }); yield* say({ by: "ada", on: a, event: "trust" }); yield* say({ by: "ada", on: c, event: "meet", set: { name: `Ann ${i}`, with: ["ada"] } });
      yield* join2(`s${i}`, a, c);
      yield* at(i * 100 + 11); yield* settle(); yield* quiet;
      assert.equal(w.posts, 0);
      const no = yield* part(`s${i}`), passed = /ten-days \S+/.exec(no.why)?.[0];
      assert.deepEqual([no.is, passed !== undefined], ["Refused", true]);
      assert.equal((yield* part(`s${i}`, { starts: [], leaves: [], [says]: [passed] })).is, "moved"); yield* settle(); yield* quiet;
      assert.deepEqual([(yield* look()).s(c), w.posts], ["reminded", i]);
    }
  })) },
  { aspect: "authority", it: "erasing somebody on either of two joined nodes covers both, parting brings nothing back, and an erased node is not joined", run: ({ b, w }) => process(b, Effect.gen(function* () {
    yield* twice; yield* join2("s1", ANN, ANNE);
    const both = erasedWith((yield* look()).own, ANNE as NodeId);
    assert.deepEqual([...both].sort(), [ANN, ANNE]);
    for (const [on, name] of [[ANN, "Ann"], [ANNE, "Anne L."]]) if (both.includes(on as NodeId)) assert.equal((yield* say({ by: "ada", on: `erasure/${name}`, event: "erase" })).is, "moved");
    yield* part("s1");
    const l = yield* look();
    assert.deepEqual([l.data(ANN)["name"], l.data(ANNE)["name"], erasedWith(l.own, ANNE as NodeId)], [undefined, undefined, [ANNE]]);
    yield* say({ by: "ada", on: "contact/c", event: "meet", set: { name: "A. Lee", with: ["ada"] } }); yield* pairs("s2", "contact/c", ANNE, "ada");
    const no = yield* say({ by: "ada", on: "same/s2", event: "join", set: { saw: { kept: "x", other: "x" }, differs: [] } });
    assert.deepEqual([no.is, /erased/.test(no.why)], ["Refused", true]);
  })) },
  { aspect: "authority", it: "joining lets nobody read or do more than they could", run: inOne(Effect.gen(function* () {
    yield* twice; yield* say({ by: "ada", on: ANNE, event: "complain" });
    assert.equal((yield* read(BEN)).asOne(ANN, ANNE), null);
    yield* join2("s1", ANN, ANNE);
    const ben = yield* read(BEN), seen = JSON.stringify([[...ben.own], ben.node(ANN), ben.nodes("same"), ben.history(ANN)]);
    assert.deepEqual([ben.node(ANN)?.data["name"], ben.node(ANNE), seen.includes(ANNE), ben.node(ANN)?.causes.map((c) => c.kind)], ["Ann", null, false, ["anomaly"]]);
    assert.deepEqual((yield* read(ADA)).history(ANN).map((h) => [h.node, h.event]), [[ANN, "meet"], [ANN, "trust"], [ANNE, "meet"], [ANNE, "trust"], [ANNE, "complain"]]);
  })) },
  { aspect: "observation", it: "a day before a join reads two nodes, the days it held read one, and who watches either hears both the join and the part", run: ({ b }) => process(b, Effect.scoped(Effect.gen(function* () {
    yield* twice;
    const heard: unknown[] = [];
    yield* Effect.forkScoped(Stream.runForEach(watch(ADA, (v) => v.node(ANNE)?.id), (x) => Effect.sync(() => { heard.push(x); }))); yield* quiet;
    yield* at(2); yield* join2("s1", ANN, ANNE); yield* quiet;
    yield* at(4); yield* part("s1"); yield* quiet;
    assert.deepEqual(heard, [ANNE, ANN, ANNE]);
    yield* at(5);
    const has = (day: number) => Effect.map(read(ADA, { known: new Date(Date.UTC(2026, 0, 1 + day)).toISOString() }), (v) => v.own.has(ANNE as NodeId));
    assert.deepEqual([yield* has(1), yield* has(3), yield* has(5)], [true, false, true]);
  }))) },
  { aspect: "purpose", it: "a decision reads the goal a person set, and is refused when it breaks it", run: inOne(Effect.gen(function* () {
    yield* agreed;
    yield* say({ by: "ada", on: GOAL, event: "change", set: { limit: 10 } });
    assert.match((yield* say({ by: "ada", on: LAUNCH, event: "approve" })).why, /goal\/budget/);
  })) },
  { aspect: "purpose", it: "a decision that rests on a goal nobody set is refused, and says which", run: inOne(Effect.gen(function* () {
    yield* at(0); yield* say({ by: "ada", on: PLAN, event: "write" }); yield* say({ by: "ada", on: PLAN, event: "agree" });
    yield* say({ by: "ada", on: LAUNCH, event: "draft", set: { plan: PLAN, goal: GOAL, cost: 40 } });
    const no = yield* say({ by: "ada", on: LAUNCH, event: "approve" });
    assert.deepEqual([no.is, /goal\/budget/.test(no.why)], ["Refused", true]);
  })) },
  { aspect: "purpose", it: "a goal that changes later decides what comes next and undoes nothing decided before", run: inOne(Effect.gen(function* () {
    yield* approved; yield* runsAre(["done"]);
    yield* say({ by: "ada", on: GOAL, event: "change", set: { limit: 10 } });
    assert.equal((yield* look()).s(LAUNCH), "approved");
  })) },
];

for (const s of SCENARIOS) {
  test(`${s.aspect}: ${s.it}`, async (t) => {
    const dirs = [0, 1, 2, 3].map(() => mkdtempSync(join(tmpdir(), "kernel-scenario-"))), w = outside();
    const b: Business = { dir: dirs[0]!, keys: dirs[2]!, source: "acme", registry, world: w, peers: () => [other] }, other: Business = { dir: dirs[1]!, keys: dirs[3]!, source: "other", registry, world: outside(), peers: () => [b] };
    const files = () => readdirSync(b.dir).filter((f) => /^\d+\.json$/.test(f)).sort();
    const done = await Effect.runPromiseExit(s.run({ b, w, other, files }).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown, never | Scope.Scope> as Effect.Effect<void, unknown>);
    for (const d of dirs) rmSync(d, { recursive: true });
    if (s.open && Exit.isSuccess(done)) throw new Error("it holds now, so take its `open` away");
    if (s.open) t.todo(s.open);
    if (Exit.isFailure(done)) throw new Error(Cause.pretty(done.cause));
  });
}
