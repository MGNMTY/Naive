// The programs as the engine reads them (B15 section 9): one fact per level 3 process, its key, triggers,
// prerequisites, activities and the record routes it writes, and the map from each old workflow key to the program
// it became. packages/naive/importers/generate-programs.ts writes them to packages/naive/src/functions/programs-facts.json through
// `factOf`; due, the loop, prerequisites, skipped, phase proof and the function agents' briefs read that file by path
// (`programFacts` in ../agents/function-spec.ts), so the engine never imports the functions unit. Pure, and it imports
// only types, so a reader that loads it loads nothing more.

import type { Program, ProgramRequires, ProgramTrigger } from "./program.ts";

/** One activity of a program, as the readers name it: its id, its title and its tasks' ids. */
export type ActivityFact = { readonly id: string; readonly title: string; readonly tasks: readonly string[] };

/** One program as the engine reads it. `key` is `<function>/<process>`, the name due, the run log and phases use. */
export type ProgramFact = {
  readonly key: string;
  readonly function: string;
  readonly process: string;
  /** The element's APQC name. */
  readonly title: string;
  readonly triggers: readonly ProgramTrigger[];
  readonly requires: ProgramRequires;
  readonly activities: readonly ActivityFact[];
  /** The record routes its tasks write and those it carries from the workflow it replaced, sorted. */
  readonly writes: readonly string[];
};

/** Every program, and each old workflow key (`<function>/<workflow file>`) under the program key it became. */
export type ProgramFacts = { readonly programs: readonly ProgramFact[]; readonly renamed: Readonly<Record<string, string>> };

/** The record types one program's tasks write, with the routes it carries, sorted. Pure. */
const writesOf = (p: Program): string[] => [...new Set([
  ...Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) => (t.kind === "generate" || t.kind === "compute" || t.kind === "person" ? [t.writes] : []))),
  ...(p.writes ?? []),
])].toSorted();

/**
 * One program's facts, given the function it belongs to (the caller knows it, so nothing here imports the runner). A
 * program that names no trigger starts on request. Pure.
 */
export const factOf = (p: Program, fn: string): ProgramFact => ({
  key: `${fn}/${p.id}`,
  function: fn,
  process: p.id,
  title: p.element.apqc?.name ?? p.id,
  triggers: p.triggers?.length ? p.triggers : [{ kind: "request" }],
  requires: p.requires ?? {},
  activities: Object.entries(p.activities).map(([id, a]) => ({ id, title: a.title, tasks: Object.keys(a.tasks) })),
  writes: writesOf(p),
});

/**
 * A key as a program key: an old workflow key the run log, a meeting, a time box or a config still names is read
 * under the program it became, and any other key is itself. Pure.
 */
export const programKeyOf = (facts: ProgramFacts, key: string): string => facts.renamed[key] ?? key;

/** Whether a program starts once and never again until its run finishes: the old intake. Pure. */
export const isOnce = (f: Pick<ProgramFact, "triggers">): boolean => f.triggers.some((t) => t.kind === "schedule" && t.every === "once");
