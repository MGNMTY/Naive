// Running Naive's Effects from code that is not Effect yet, and from a CLI (EE-125, EE-511).
// The kernel's exitCode, describe, runIn and unwrapExit live in packages/kernel/src/ports/run.ts.
import { Cause, Effect, Exit, Tracer } from "effect";
import type { NaiveError } from "./errors.ts";
import { describe as describeKernel, exitCode as kernelExitCode, runIn, unwrapExit } from "../../../../kernel/src/ports/run.ts";
import { ventureRuntime, type VentureOverrides, type VentureRuntime, type VentureServices } from "./runtime.ts";

export { runIn };

/** One line for a person: the kernel's own words, and Naive's for a failed deploy. */
export const describe = (error: NaiveError): string =>
  error._tag === "DeployFailed" ? `deploy failed (${error.channel}): ${error.message}` : describeKernel(error);

export const exitCode = (error: NaiveError): 1 | 2 => (error._tag === "DeployFailed" ? 1 : kernelExitCode(error));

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
