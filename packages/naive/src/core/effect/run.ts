// Running Naive's Effects from code that is not Effect yet, and from a CLI (EE-125, EE-479).
// Shared exitCode, describe, runIn, and unwrapExit live in packages/kernel/src/ports/run.ts.
import { Cause, Effect, Exit, Tracer } from "effect";
import type { NaiveError } from "./errors.ts";
import { describe, exitCode, runIn, unwrapExit } from "../../../../kernel/src/ports/run.ts";
import { ventureRuntime, type VentureOverrides, type VentureRuntime, type VentureServices } from "./runtime.ts";

export { describe, exitCode, runIn };

let built: VentureRuntime | undefined;
const runtime = (): VentureRuntime => built ??= ventureRuntime(".", { tracer: Tracer.nativeTracer });

export const runSync = <A, E>(effect: Effect.Effect<A, E, VentureServices>): A => unwrapExit(runtime().runSyncExit(effect));

export const runPromise = async <A, E>(effect: Effect.Effect<A, E, VentureServices>): Promise<A> => unwrapExit(await runtime().runPromiseExit(effect));

/** One CLI run on the runtime it is given: the value, or undefined once the failure is printed and the exit code set. */
const main = <A>(rt: VentureRuntime, effect: Effect.Effect<A, NaiveError, VentureServices>): Promise<A | undefined> =>
  rt.runPromiseExit(effect).then((exit) => {
    if (Exit.isSuccess(exit)) return exit.value;
    const failure = Cause.findErrorOption(exit.cause);
    if (failure._tag === "Some") { console.error(describe(failure.value)); process.exitCode = exitCode(failure.value); }
    else { console.error(Cause.pretty(exit.cause)); process.exitCode = 2; }
    return undefined;
  });

export const runMain = <A>(effect: Effect.Effect<A, NaiveError, VentureServices>, on?: VentureRuntime): Promise<A | undefined> => main(on ?? runtime(), effect);

export const runVenture = <A>(dir: string, effect: Effect.Effect<A, NaiveError, VentureServices>, overrides?: VentureOverrides): Promise<A | undefined> => {
  const rt = ventureRuntime(dir, overrides);
  return runMain(effect, rt).finally(() => rt.dispose());
};
