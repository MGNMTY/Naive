// The programs as the engine reads them (B15 section 9): one fact per level 3 process, its key, triggers,
// prerequisites, activities and the record routes it writes, and the map from each old workflow key to the program
// it became. packages/naive/importers/generate-programs.ts writes them to packages/naive/src/functions/programs-facts.json through
// `factOf`; due, the loop, prerequisites, skipped, phase proof and the function agents' briefs read that file by path
// (`programFacts` in ../agents/function-spec.ts), so the engine never imports the functions unit. Pure, and it imports
// only types, so a reader that loads it loads nothing more.

import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Program, ProgramTrigger } from "./program.ts";

/** One activity of a program, as the readers name it: its id, its title and its tasks' ids. */
export type ActivityFact = { readonly id: string; readonly title: string; readonly tasks: readonly string[] };

/** A trigger as the readers name it: a record state's type as the place its records are read from (`strategy/bets`). */
export type TriggerFact =
  | Exclude<ProgramTrigger, { readonly kind: "record-state" }>
  | { readonly kind: "record-state"; readonly type: string; readonly state: string; readonly during?: "campaign" | "sprint" };

/** One program as the engine reads it. `key` is `<function>/<process>`, the name due, the run log and phases use. */
export type ProgramFact = {
  readonly key: string;
  readonly function: string;
  readonly process: string;
  /** The element's APQC name. */
  readonly title: string;
  readonly triggers: readonly TriggerFact[];
  /** What must exist first: `meetings` as program keys, worked out from the element handles the program names. */
  readonly requires: { readonly meetings?: readonly string[]; readonly records?: readonly string[] };
  readonly activities: readonly ActivityFact[];
  /** The role the element's mechanism names, once it is declared. Left out while the slot is a hole or a proposal (EE-487). */
  readonly mechanism?: string;
  /** The record routes its tasks write and those it carries from the workflow it replaced, sorted. */
  readonly writes: readonly string[];
};

/** Every program, and each old workflow key (`<function>/<workflow file>`) under the program key it became. */
export type ProgramFacts = { readonly programs: readonly ProgramFact[]; readonly renamed: Readonly<Record<string, string>> };

/** How the facts turn a handle into the name the readers use: the route a record type is written at, the place its records are read from, and a process's program key. */
export type Names = { readonly routeOf: (type: RecordHandle) => string; readonly placeOf: (type: RecordHandle) => string; readonly keyOf: (process: ElementId) => string; readonly roleOf?: (process: string) => string | null };

/** One record route as the route table lists it; only these fields are read here. */
export type RouteRow = { readonly kind: string; readonly route: string; readonly record?: string; readonly collection?: "list" | "item"; readonly view_of?: string };

/**
 * The route a program writes a record type at: its item route (`assets/leases/[id]`) when it is a collection, else
 * its one route (`support/policy`). Null when the route table has none for the type. Pure.
 */
export const writeRouteOf = (routes: readonly RouteRow[], type: string): string | null => {
  const own = routes.filter((r) => r.kind === "record" && r.record === type && !r.view_of);
  return (own.find((r) => r.collection === "item") ?? own.find((r) => !r.collection) ?? null)?.route ?? null;
};

/** The place a record type's records are read from: its list route (`strategy/goals`) when it is a collection, else its one route. Null when it has none. Pure. */
export const placeRouteOf = (routes: readonly RouteRow[], type: string): string | null => {
  const own = routes.filter((r) => r.kind === "record" && r.record === type && !r.view_of);
  return (own.find((r) => r.collection === "list") ?? own.find((r) => !r.collection) ?? null)?.route ?? null;
};

/** The record types one program's tasks write, with the routes of the types it carries, sorted. Pure. */
const writesOf = (p: Program, names: Names): string[] => [...new Set([
  ...Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) => (t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" ? [t.writes] : []))),
  ...(p.writes ?? []).map(names.routeOf),
])].toSorted();

/** One trigger as the readers name it: a record state's handle becomes the place its records are read from. Pure. */
const triggerFactOf = (t: ProgramTrigger, names: Names): TriggerFact => t.kind === "record-state" ? { ...t, type: names.placeOf(t.type) } : t;

/**
 * One program's facts, given the function it belongs to and how handles are named (the caller knows both, so nothing
 * here imports the runner or reads the route table). A program that names no trigger starts on request. Pure.
 */
export const factOf = (p: Program, fn: string, names: Names): ProgramFact => {
  const mechanism = names.roleOf?.(p.id) ?? null;
  return {
    key: `${fn}/${p.id}`,
    function: fn,
    process: p.id,
    title: p.title ?? p.id,
    triggers: p.triggers?.length ? p.triggers.map((t) => triggerFactOf(t, names)) : [{ kind: "request" }],
    requires: p.requires ? { ...(p.requires.meetings ? { meetings: p.requires.meetings.map(names.keyOf) } : {}), ...(p.requires.records ? { records: p.requires.records.map(names.placeOf) } : {}) } : {},
    activities: Object.entries(p.activities).map(([id, a]) => ({ id, title: a.title, tasks: Object.keys(a.tasks) })),
    ...(mechanism === null ? {} : { mechanism }),
    writes: writesOf(p, names),
  };
};

/**
 * A key as a program key: an old workflow key the run log, a meeting, a time box or a config still names is read
 * under the program it became, and any other key is itself. Pure.
 */
export const programKeyOf = (facts: ProgramFacts, key: string): string => facts.renamed[key] ?? key;

/** Whether a program starts once and never again until its run finishes: the old intake. Pure. */
export const isOnce = (f: Pick<ProgramFact, "triggers">): boolean => f.triggers.some((t) => t.kind === "schedule" && t.every === "once");
