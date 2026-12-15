// The programs as a port, so the engine reaches every function's programs without importing the functions unit
// (`scripts/dependency-rules.ts` lets the engine import only the units before it). The generated list in
// packages/naive/src/functions/programs.ts calls `usePrograms(allPrograms)` when it loads, and an entry point loads it.

import { Effect } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import type { Program } from "./program.ts";

let registered: readonly Program[] | null = null;

/** Register every program. The generated `functions/programs.ts` does this when it loads. */
export const usePrograms = (programs: readonly Program[]): void => { registered = programs; };

/** Every registered program, or null in a process that never loaded `functions/programs.ts`. */
export const thePrograms = (): readonly Program[] | null => registered;

/** The sentence a caller refuses with when no program is registered. */
export const NO_PROGRAMS = "no programs are registered: load packages/naive/src/functions/programs.ts at the entry point";

/**
 * Every program, loading the generated list by its path when no entry point has yet. The engine reads the functions'
 * programs the way it read their workflow files, by path, so the units keep their order.
 */
export const loadPrograms = Effect.fnUntraced(function* (): Effect.fn.Return<readonly Program[], CannotRun> {
  if (registered === null) {
    const list = new URL(["..", "..", "functions", "programs.ts"].join("/"), import.meta.url).href;
    yield* Effect.tryPromise({ try: () => import(list), catch: (cause) => new CannotRun({ message: `${NO_PROGRAMS} (${String(cause)})`, cause }) });
  }
  if (registered === null) return yield* new CannotRun({ message: NO_PROGRAMS });
  return registered;
});
