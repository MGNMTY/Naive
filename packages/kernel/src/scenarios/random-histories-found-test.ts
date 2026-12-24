// What the random histories found wrong in the runtime, each as the shortest act that shows it. The lines a start could
// lose are in ports/timeline-files-test.ts, beside the store they were lost from.

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import { look as read } from "../client/index.ts";
import { at, lines, look, outside, process, quiet, savedPath, say, type Business } from "./host.ts";
import { studio } from "./studio.ts";

const registry = await Effect.runPromise(studio), ada = { actor: "ada", as: "act" } as const;
/** A business over new files, and another it knows. */
const between = (what: string, body: (acme: Business, other: Business) => Effect.Effect<void, unknown>) => test(what, async () => {
  const dirs = [0, 1, 2, 3].map(() => mkdtempSync(join(tmpdir(), "kernel-found-")));
  const over = (source: string, i: number, peers: () => readonly Business[]): Business => ({ dir: dirs[i]!, keys: dirs[i + 1]!, source, registry, world: outside(), peers });
  const acme: Business = over("acme", 0, () => [other]), other: Business = over("other", 2, () => [acme]);
  try { await Effect.runPromise(Effect.andThen(at(0), body(acme, other)).pipe(Effect.provide(TestClock.layer()), Effect.scoped) as Effect.Effect<void, unknown>); }
  finally { for (const d of dirs) rmSync(d, { recursive: true, force: true }); }
});

between("an act that speaks of two people in turn keeps each one's words under their own key", (b) => process(b, Effect.gen(function* () {
  const note = (name: string, says: string) => ({ on: "client/1", event: "note", set: { name, says } });
  assert.equal((yield* say({ by: "ada", ...note("priya", "is moving house"), also: [note("zora", "is expecting")] })).is, "moved");
  const parts = JSON.parse((yield* lines)[0]!.envelope.payload) as { parts: readonly { of: string }[] };
  assert.deepEqual(parts.parts.map((p) => p.of), ["priya", "zora"]);
  // Erasing the second leaves nothing of theirs, and what was said of the first still opens.
  yield* say({ by: "ada", on: "erasure/zora", event: "erase" });
  assert.deepEqual((yield* look()).data("client/1"), { name: "priya", says: "is moving house" });
  assert.equal((yield* say({ by: "ada", ...note("zora", "is back"), also: [note("ann", "is new")] })).why.split(":")[0], "erased");
})));

between("words said before the act names anybody are about the one it goes on to name", (b) => process(b, Effect.gen(function* () {
  assert.equal((yield* say({ by: "ada", on: "client/1", event: "note", set: { says: "is moving house" }, also: [{ on: "client/1", event: "note", set: { name: "priya" } }] })).is, "moved");
  yield* say({ by: "ada", on: "erasure/priya", event: "erase" });
  assert.deepEqual((yield* look()).data("client/1"), {});
  assert.doesNotMatch(readFileSync(join(b.dir, "000000000001.json"), "utf8"), /moving house/);
})));

between("an act that tells another business two things sends both, each in its own words", (acme, other) => Effect.gen(function* () {
  yield* process(other, say({ by: "ben", on: "partner/acme", event: "know", set: { business: "acme" } }));
  yield* process({ ...acme, every: 1 }, Effect.gen(function* () {
    yield* say({ by: "ada", on: "partner/other", event: "know", set: { business: "other" } });
    const tell = (text: string) => ({ on: "partner/other", event: "tell", set: { text } });
    yield* say({ by: "ada", ...tell("the first"), also: [tell("the second")] });
    yield* quiet; yield* TestClock.adjust("5 minutes"); yield* quiet;
    assert.deepEqual((yield* look()).runs.map((r) => r.own.s), ["done", "done"]);
  }));
  assert.deepEqual(yield* process(other, Effect.map(look(), (l) => l.data("partner/acme")["heard"])), ["the first", "the second"]);
  // The fold that stops inside the line is not the one that is kept.
  assert.ok(readFileSync(savedPath(acme), "utf8").includes("the second"));
}));

between("a draft that asks for something nobody may do is refused at once, also when a person must agree to what comes before it", (b) => process(b, Effect.gen(function* () {
  yield* say({ by: "ada", on: "goal/budget", event: "set", set: { limit: 100 } });
  const change = { by: "scout", on: "goal/budget", event: "change", set: { limit: 200 } };
  // The relation was never proposed, so it names no node, and nobody could have been shown this draft.
  assert.deepEqual([(yield* say({ ...change, also: [{ on: "relation/0", event: "assert" }] })).why.split(":")[0], (yield* lines).length], ["no-row", 1]);
  // What a person's yes to the first event makes possible is still held for that person.
  yield* say({ by: "scout", on: "plan/spring", event: "write" });
  const whole = yield* say({ by: "scout", on: "plan/spring", event: "agree", also: [{ on: "launch/spring", event: "draft", set: { plan: "plan/spring", goal: "goal/budget", cost: 60 } }, { on: "launch/spring", event: "approve" }] });
  assert.deepEqual([whole.is, (yield* read(ada)).waiting.map((w) => w.seq)], ["held", [whole.seq]]);
})));
