// The timeline in memory: the adapter a test or a rehearsal provides. One synchronous step is its transaction.

import { Clock, Effect, Layer } from "effect";
import { brokenAt, ChainBroken, type Line, planAppend, snapshotOf, Timeline } from "./timeline.ts";

/** A timeline that starts from these lines, as a restored host does. */
export const memoryTimeline = (from: readonly Line[] = []) => Layer.sync(Timeline, () => {
  const lines: Line[] = [...from];
  return {
    head: Effect.sync(() => snapshotOf(lines).head),
    read: (after) => Effect.suspend(() => {
      const broken = brokenAt(lines, null);
      return broken === null ? Effect.succeed(lines.slice(after)) : Effect.fail(new ChainBroken({ seq: broken }));
    }),
    append: Effect.fnUntraced(function* (judged, expected) {
      const clock = new Date(yield* Clock.currentTimeMillis).toISOString();
      const plan = planAppend(snapshotOf(lines), judged, expected, clock);
      if (plan._tag === "Already") return plan.line;
      if (plan._tag !== "Write") return yield* Effect.fail(plan);
      lines.push(plan.line);
      return plan.line;
    }),
  };
});
export const MemoryTimeline = memoryTimeline();
