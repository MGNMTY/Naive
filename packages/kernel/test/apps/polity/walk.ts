// One path from an empty model to the end of a contract among three equals.
//   node packages/kernel/test/apps/polity/walk.ts
import assert from "node:assert/strict";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import { Post } from "./kinds.ts";
import { at, begins, DIG, LINE, lines, polity, reads, ROPE, say, seenBy, WELL, wording, type Told, type Who } from "./model.ts";

/** Says it, and holds what the timeline has after to what the walk expects. */
const tell = Effect.fnUntraced(function* (who: Who, events: readonly Told[], want: string) {
  const came = yield* say(who, events);
  console.log(`${who}: ${events.map((e) => `${e.event} ${e.node}`).join(", ")}\n   -> ${came}`);
  assert.equal(came, want);
});
const stands = Effect.fnUntraced(function* (node: string, want: string) {
  const now = yield* reads(node), causes = (yield* seenBy("ada")).node(node)?.causes ?? [];
  console.log(`   ${node} is ${now}${causes.length ? `, ${causes.map((c) => `${c.kind} from ${c.roots.join(" ")}`).join(" and ")}` : ""}`);
  assert.equal(now, want);
});

const letters: string[] = [];
const walk = Effect.gen(function* () {
  const consent: Told = { node: WELL, event: "consent" }, end: Told = { node: WELL, event: "end" };
  yield* at(1);
  for (const who of ["ada", "ben", "cyd"] as const) yield* tell(who, [{ node: `member/${who}`, event: "join" }], "moved");
  yield* tell("ada", [{ node: WELL, event: "propose", set: wording }], "moved");
  yield* tell("ada", [consent], "moved");
  yield* tell("ben", [consent], "moved");
  yield* stands(WELL, "offered");
  yield* tell("ben", begins, "no line, guard: its contract is not in force");
  yield* tell("cyd", [consent, ...begins], "moved");
  yield* stands(WELL, "in_force");

  yield* at(9);
  yield* tell("ada", [{ node: DIG, event: "perform" }], "moved");
  yield* tell("ben", [{ node: LINE, event: "perform" }], "moved");
  yield* tell("ada", [{ node: WELL, event: "close" }], "no line, guard: somebody has not done what they owe");
  yield* stands(WELL, "in_force");
  const before = (yield* lines).length;
  // Who is told nothing while the post is down: the party to the one duty that can still be late.
  assert.deepEqual((yield* seenBy("ada")).needing(Post.key), [{ node: ROPE, on: "miss", program: "polity/Tell", run: null }]);

  yield* at(15);
  yield* stands(ROPE, "late, impaired");
  yield* stands(WELL, "in_force, impaired");
  // The notice goes out beside the walk, so the walk waits for its run to read done.
  yield* TestClock.adjust("1 second").pipe(Effect.andThen(seenBy("ada")), Effect.map((v) => v.nodes("run").some((r) => r.s === "done")), Effect.repeat({ until: (done) => done, times: 100 }));
  console.log(`   letters sent about: ${letters.join(", ")}`);
  assert.deepEqual(letters, [ROPE]);
  assert.deepEqual((yield* seenBy("ada")).needing(Post.key), []);
  assert.ok((yield* lines).slice(before).every((l) => l.envelope.actor === "runner"), "no person had to say the date was missed");
  yield* tell("ben", [end], "no line, guard: no other party is past the days for repair");

  yield* at(20);
  yield* stands(ROPE, "broken, down");
  yield* stands(WELL, "in_force, down");
  yield* tell("cyd", [{ node: ROPE, event: "perform" }], "no line, no-row: a broken duty has no perform");
  yield* tell("cyd", [end], "no line, guard: no other party is past the days for repair");
  yield* tell("ben", [end], "moved");
  yield* stands(WELL, "ended, down");
  assert.deepEqual((yield* lines).filter((l) => l.envelope.actor !== "runner").map((l) => l.envelope.actor), ["ada", "ben", "cyd", "ada", "ada", "ben", "cyd", "ada", "ben", "ben"]);
});
await Effect.runPromise(walk.pipe(Effect.provide(polity(letters))));
