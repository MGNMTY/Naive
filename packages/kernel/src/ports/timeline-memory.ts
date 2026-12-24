// The timeline in memory: the adapter a test or a rehearsal provides. One synchronous step is its transaction.

import { Effect, Layer, Stream, SubscriptionRef } from "effect";
import { brokenAt, ChainBroken, type Line, planAppend, snapshotOf, Timeline } from "./timeline.ts";

/** A timeline that starts from these lines, as a restored host does. */
export const memoryTimeline = (from: readonly Line[] = []) => Layer.effect(Timeline, Effect.gen(function* () {
  const lines: Line[] = [...from], landed = yield* SubscriptionRef.make(lines.length);
  return {
    lines: Effect.sync(() => [...lines]),
    head: Effect.sync(() => snapshotOf(lines).head),
    read: (after) => Effect.suspend(() => {
      const broken = brokenAt(lines, null);
      return broken === null ? Effect.succeed(lines.slice(after)) : Effect.fail(new ChainBroken({ seq: broken }));
    }),
    append: Effect.fnUntraced(function* (judged, expected) {
      const plan = planAppend(snapshotOf(lines), judged, expected);
      if (plan._tag === "Already") return plan.line;
      if (plan._tag !== "Write") return yield* Effect.fail(plan);
      lines.push(plan.line);
      yield* SubscriptionRef.set(landed, lines.length);
      return plan.line;
    }),
    past: (seq) => SubscriptionRef.changes(landed).pipe(Stream.filter((n) => n > seq), Stream.take(1), Stream.runDrain),
  };
}));
export const MemoryTimeline = memoryTimeline();
