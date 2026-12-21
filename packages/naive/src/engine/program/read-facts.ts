// functions/programs-facts.json as an Effect reads it, and the one copy a process keeps. `programFacts` in
// ../agents/function-spec.ts gives the same copy to code that is not Effect yet. It is read by path, so the engine never
// imports the functions unit (B15 section 9), and it sits here so that a module of the framework's layer reads the
// programs without importing the agents' layer.

import { join } from "node:path";
import { Effect } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import { readJson } from "../../core/effect/fs.ts";
import type { ProgramFacts } from "./facts.ts";

/** Where the generator writes the facts (packages/naive/importers/generate-programs.ts), from the repository root. */
export const FACTS_FILE = "packages/naive/src/functions/programs-facts.json";
const root = new URL("../../../../../", import.meta.url).pathname;

/** The copy this process read, shared by both readers. */
export const kept: { facts?: ProgramFacts } = {};

/** Every program as the engine reads it, read once per process. */
export const readProgramFacts = Effect.fn("readProgramFacts")(function* (): Effect.fn.Return<ProgramFacts, NaiveError, "naive/VentureFs"> {
  return kept.facts ??= (yield* readJson(join(root, FACTS_FILE))) as ProgramFacts;
});
