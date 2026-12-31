// The kernel's entry-point runners, used only at driving ports (EE-125, EE-511).
import { Cause, type Context, Effect, Exit, Layer, ManagedRuntime, Tracer } from "effect";
import type { KernelError } from "./errors.ts";
import { FINDINGS_FLAG, foundAt, findingsLine, type Found } from "./findings.ts";
import { NodeFs } from "./fs.ts";
import { NodeProcessLive } from "./process.ts";

/** The kernel's own Node services, which every product may use. */
export type CoreServices = "kernel/Files" | "kernel/Process";

/** Default Node layer providing Files, Process, and the native tracer. */
export const CoreLive: Layer.Layer<CoreServices> = Layer.mergeAll(
  NodeFs,
  NodeProcessLive,
  Layer.succeed(Tracer.Tracer, Tracer.nativeTracer),
);

let built: ManagedRuntime.ManagedRuntime<CoreServices, never> | undefined;
const coreRuntime = (): ManagedRuntime.ManagedRuntime<CoreServices, never> =>
  built ??= ManagedRuntime.make(CoreLive);

/** Throws the tagged error itself (not a wrapper), so callers see `_tag` and `message`. */
export const unwrapExit = <A, E>(exit: Exit.Exit<A, E>): A => {
  if (Exit.isSuccess(exit)) return exit.value;
  const failure = Cause.findErrorOption(exit.cause);
  throw failure._tag === "Some" ? failure.value : Cause.squash(exit.cause);
};

/** Runs an Effect inside an existing Context and optional AbortSignal without creating a new root runtime. */
export const runIn = <R>(context: Context.Context<R>, signal?: AbortSignal) =>
  <A, E>(effect: Effect.Effect<A, E, R>): Promise<A> => Effect.runPromiseExitWith(context)(effect, { signal }).then(unwrapExit);

export const exitCode = (error: KernelError): 1 | 2 => (error._tag === "CannotRun" ? 2 : 1);

export const describe = (error: KernelError): string => {
  switch (error._tag) {
    case "IoError": return `cannot ${error.op} ${error.path}`;
    case "ParseError": return `${error.path} is not valid JSON`;
    case "NotFound": return `${error.what} not found${error.path ? `: ${error.path}` : ""}`;
    case "SchemaInvalid": return `${error.schema}: ${error.errors.join("; ")}`;
    case "Refused": return `refused (${error.rule}): ${error.message}${error.hint ? ` ${error.hint}` : ""}`;
    case "CannotRun": return `cannot run: ${error.message}`;
    case "VersionConflict": return error.message;
  }
};

/** Runs an Effect on the default neutral Node core services and unwraps any tagged error. */
export const runPromise = <A, E>(effect: Effect.Effect<A, E, CoreServices>): Promise<A> =>
  coreRuntime().runPromiseExit(effect).then(unwrapExit);

/** Runs one CLI Effect on the default neutral Node core services, prints a single-line error and sets process.exitCode on failure. */
export const runMain = <A>(effect: Effect.Effect<A, KernelError, CoreServices>): Promise<A | undefined> =>
  coreRuntime().runPromiseExit(effect).then((exit) => {
    if (Exit.isSuccess(exit)) return exit.value;
    const failure = Cause.findErrorOption(exit.cause);
    if (failure._tag === "Some") {
      console.error(describe(failure.value));
      process.exitCode = exitCode(failure.value);
    } else {
      console.error(Cause.pretty(exit.cause));
      process.exitCode = 2;
    }
    return undefined;
  });

/** Runs one CLI Effect on the provided layer, prints a single-line error and sets process.exitCode on failure. */
export const runCliEffect = <A, R>(
  layer: Layer.Layer<R>,
  effect: Effect.Effect<A, KernelError, R>,
): Promise<A | undefined> => {
  const rt = ManagedRuntime.make(layer);
  return rt.runPromiseExit(effect).then((exit) => {
    if (Exit.isSuccess(exit)) return exit.value;
    const failure = Cause.findErrorOption(exit.cause);
    if (failure._tag === "Some") {
      console.error(describe(failure.value));
      process.exitCode = exitCode(failure.value);
    } else {
      console.error(Cause.pretty(exit.cause));
      process.exitCode = 2;
    }
    return undefined;
  }).finally(() => rt.dispose());
};

/**
 * Hands over a check's findings when it was started with `--findings`: prints the one line, sets the exit status and
 * answers true, so the check says nothing else. Answers false when it was not asked. For a check's entry point only.
 */
export const handOver = (found: readonly (string | Found)[], says?: string): boolean => {
  if (!process.argv.includes(FINDINGS_FLAG)) return false;
  console.log(findingsLine(found.map((f) => (typeof f === "string" ? foundAt(f) : f)), says));
  process.exitCode = found.length > 0 ? 1 : 0;
  return true;
};
