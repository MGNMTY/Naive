// The timeline in memory: the adapter a test or a rehearsal provides. One synchronous step is its transaction.

import { Clock, Effect, Layer } from "effect";
import { brokenAt, ChainBroken, EMPTY, type Line, planAppend, Timeline } from "./timeline.ts";

/** A timeline that starts from these lines, as a restored host does. */
export const memoryTimeline = (from: readonly Line[] = []) => Layer.sync(Timeline, () => {
  const lines: Line[] = [...from];
  const head = () => { const l = lines.at(-1); return l ? { seq: l.seq, recordedAt: l.recordedAt, hash: l.hash } : EMPTY; };
  return {
    head: Effect.sync(head),
    read: (after) => Effect.suspend(() => {
      const broken = brokenAt(lines, null);
      return broken === null ? Effect.succeed(lines.slice(after)) : Effect.fail(new ChainBroken({ seq: broken }));
    }),
    append: Effect.fnUntraced(function* (judged, expected) {
      const clock = new Date(yield* Clock.currentTimeMillis).toISOString();
      const plan = planAppend({
        head: head(),
        byId: (id) => lines.find((l) => l.envelope.id === id) ?? null,
        at: (seq) => lines[seq - 1] ?? null,
        answerTo: (draft) => lines.find((l) => l.envelope.accepts === draft && l.outcome._tag !== "held") ?? null,
        nodeSeq: (node) => lines.findLast((l) => l.nodeSeqs[node] !== undefined)?.nodeSeqs[node] ?? 0,
      }, judged, expected, clock);
      if (plan._tag === "Already") return plan.line;
      if (plan._tag !== "Write") return yield* Effect.fail(plan);
      lines.push(plan.line);
      return plan.line;
    }),
  };
});
export const MemoryTimeline = memoryTimeline();
