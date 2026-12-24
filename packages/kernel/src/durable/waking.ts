// When a host that may be put to sleep, or may die, has to wake by itself. A deadline is one time. Work under way is
// another: whatever stops a host in the middle of it, only the host's own alarm brings it back, because nobody is there
// to ask. So the alarm is set before an act is judged, and it stays set until no work is open.

import { Clock, Effect } from "effect";
import { Host, modelAt } from "../door/index.ts";
import type { Instant } from "../machine/machine.ts";
import { Timeline } from "../ports/timeline.ts";
import { runsOwed } from "../reads/owed.ts";
import { runNode } from "../runs/run-key.ts";
import type { RunState } from "../runs/run-kind.ts";
import { Runner, settle } from "./durable.ts";

/** A run that waits for nothing the host does: it is over, or it is held until a person acts, which wakes the host. */
const RESTS = new Set<RunState>(["done", "failed", "settled", "cancelled", "held"]);
const MINUTE = 60_000, HOUR = 3_600_000;
const instant = (ms: number) => new Date(ms).toISOString() as Instant;

/**
 * Does one thing as a host that sleeps: sets its alarm, does it, starts what is owed, and sets the alarm to when it must
 * wake next. Null is never: nothing is under way and nothing is due. `soon` is the shortest wait while work is under
 * way. It grows with the time since the last line, up to an hour, so work that waits long does not keep the host awake.
 */
export const awake = Effect.fn("kernel/awake")(function* <A, E, R>(body: Effect.Effect<A, E, R>, soon: number = MINUTE) {
  const runner = yield* Runner;
  // An act settles too, and knows of deadlines alone. What it would set is left to the end, or it would take this alarm away.
  const held = Effect.provideService(Runner, { ...runner, alarm: () => Effect.void });
  yield* runner.alarm(instant((yield* Clock.currentTimeMillis) + soon));
  const done = yield* Effect.exit(held(body)), { due } = yield* held(settle());
  const now = yield* Clock.currentTimeMillis, lines = yield* (yield* Timeline).lines, world = yield* modelAt(lines, instant(now));
  // Asked of what the timeline owes and not of the runs there are, because a run just started has no line yet.
  const open = runsOwed((yield* Host).source, lines, world.fired).some((key) => !RESTS.has((world.own.get(runNode(key))?.s ?? "absent") as RunState));
  const again = instant(now + Math.max(soon, Math.min(HOUR, now - Date.parse(lines.at(-1)?.recordedAt ?? instant(now)))));
  yield* runner.alarm(!open ? due : due !== null && due < again ? due : again);
  return yield* done;
});
