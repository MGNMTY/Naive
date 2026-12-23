import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { act, timelineContract } from "./timeline-contract.ts";
import { brokenAt, signedBytes, Timeline } from "./timeline.ts";
import { MemoryTimeline, memoryTimeline } from "./timeline-memory.ts";

for (const [what, run] of timelineContract(memoryTimeline)) test(`memory: ${what}`, () => Effect.runPromise(run));

test("a line edited, dropped or moved after it was written breaks the chain where it happened", () => Effect.runPromise(Effect.gen(function* () {
  const t = yield* Timeline;
  for (const [i, id] of ["a", "b", "c"].entries()) yield* t.append(act(id, { entryclass: "observation" }), i);
  const [a, b, c] = yield* t.read(0);
  assert.ok(a && b && c);
  assert.equal(brokenAt([a, { ...b, recordedAt: "2020-01-01T00:00:00.000Z" }, c], null), 2);
  assert.equal(brokenAt([a, c], null), 3);
  assert.equal(brokenAt([b, a, c], null), 2);
  assert.equal(brokenAt([b, c], a.hash), null);
}).pipe(Effect.provide(MemoryTimeline))));

test("the signer signs what it saw and a digest of the payload, so the signature outlives an erased payload", () => {
  const { envelope } = act("a");
  assert.equal(signedBytes({ ...envelope, payload: "" }), signedBytes(envelope));
  assert.notEqual(signedBytes({ ...envelope, payloadDigest: "other" }), signedBytes(envelope));
  assert.notEqual(signedBytes({ ...envelope, accepts: 3 }), signedBytes(envelope));
  const [first] = envelope.events;
  assert.notEqual(signedBytes({ ...envelope, events: [{ ...first, seen: 1 }] }), signedBytes(envelope));
});
