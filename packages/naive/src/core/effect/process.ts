// Naive's HostRuntime-aware process service (EE-125, EE-479).
// Shared types, NaiveProcess Context.Service tag, ProcessFake, and NodeSpawner live in packages/kernel/src/ports/process.ts.
import { Effect, Layer } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import {
  hostedRefusal,
  NaiveProcess,
  NodeSpawner,
  type ProcessRun,
  spawnedRun,
} from "../../../../kernel/src/ports/process.ts";
import { HostRuntime } from "./host-runtime.ts";

export {
  fakeProcess,
  hostedRefusal,
  NaiveProcess,
  type NaiveProcessShape,
  NodeProcessLive,
  ProcessFake,
  type ProcessResult,
  type ProcessRun,
  type ProcessScript,
  runProcess,
  type Scripted,
  type Stdio,
} from "../../../../kernel/src/ports/process.ts";

/**
 * The default layer: a hosted run is refused, and a laptop run goes to Node's spawner. It is built over whichever
 * HostRuntime is provided, so `Hosted()` in a test refuses without starting anything.
 */
export const NaiveProcessLive: Layer.Layer<"naive/NaiveProcess", never, "naive/HostRuntime"> = Layer.effect(
  NaiveProcess,
  Effect.gen(function* () {
    const host = yield* HostRuntime;
    const spawner = yield* Effect.provide(Effect.context<ChildProcessSpawner.ChildProcessSpawner>(), NodeSpawner);
    return {
      run: Effect.fnUntraced(function* (spec: ProcessRun) {
        if (yield* host.hosted) return yield* Effect.fail(hostedRefusal(spec.feature));
        return yield* Effect.provide(spawnedRun(spec), spawner);
      }),
    };
  }),
);
