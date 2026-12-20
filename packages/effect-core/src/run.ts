// Neutral shared Effect execution helpers (EE-125, EE-479).
import { Cause, type Context, Effect, Exit, Layer, ManagedRuntime } from "effect";
import type { NaiveError } from "./errors.ts";

/** Throws the tagged error itself (not a wrapper), so callers see `_tag` and `message`. */
export const unwrapExit = <A, E>(exit: Exit.Exit<A, E>): A => {
  if (Exit.isSuccess(exit)) return exit.value;
  const failure = Cause.findErrorOption(exit.cause);
  throw failure._tag === "Some" ? failure.value : Cause.squash(exit.cause);
};

/** Runs an Effect inside an existing Context and optional AbortSignal without creating a new root runtime. */
export const runIn = <R>(context: Context.Context<R>, signal?: AbortSignal) =>
  <A, E>(effect: Effect.Effect<A, E, R>): Promise<A> => Effect.runPromiseExitWith(context)(effect, { signal }).then(unwrapExit);

export const exitCode = (error: NaiveError): 1 | 2 => (error._tag === "CannotRun" ? 2 : 1);

export const describe = (error: NaiveError): string => {
  switch (error._tag) {
    case "IoError": return `cannot ${error.op} ${error.path}`;
    case "ParseError": return `${error.path} is not valid JSON`;
    case "NotFound": return `${error.what} not found${error.path ? `: ${error.path}` : ""}`;
    case "SchemaInvalid": return `${error.schema}: ${error.errors.join("; ")}`;
    case "Refused": return `refused (${error.rule}): ${error.message}${error.hint ? ` ${error.hint}` : ""}`;
    case "CannotRun": return `cannot run: ${error.message}`;
    case "DeployFailed": return `deploy failed (${error.channel}): ${error.message}`;
    case "VersionConflict": return error.message;
  }
};

/** Runs one CLI Effect on the provided layer, prints a single-line error and sets process.exitCode on failure. */
export const runCliEffect = <A, R>(
  layer: Layer.Layer<R>,
  effect: Effect.Effect<A, NaiveError, R>,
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
