// The programs as the engine reads them (B15 section 9): one fact per level 3 process, its key, triggers,
// prerequisites, activities and the record routes it writes, and the map from each old workflow key to the program
// it became. packages/naive/importers/generate-programs.ts writes them to packages/naive/src/functions/programs-facts.json through
// `factOf`; due, the loop, prerequisites, skipped, phase proof and the function agents' briefs read that file by path
// (`programFacts` in ../agents/function-spec.ts), so the engine never imports the functions unit. Pure.

import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { asksModel, partsOf } from "./intake.ts";
import { type Program, type ProgramTrigger, type Holding, type IdStarts, type Reaches, type Task, unwritten, writesOfTask } from "./program.ts";

/**
 * One activity of a program, as the readers name it: its id, its title and its tasks' ids. `intake` marks one that creates
 * the program's subject: `true` when the intake owes all of it, `part` when each subject's own run finishes it (./intake.ts).
 * `written` marks one a run can start. The others wait until somebody writes them.
 */
export type ActivityFact = { readonly id: string; readonly title: string; readonly tasks: readonly string[]; readonly written?: true; readonly intake?: true | "part" };

/** A trigger as the readers name it: a record state's type as the place its records are read from (`strategy/bets`). */
export type TriggerFact =
  | Exclude<ProgramTrigger, { readonly kind: "record-state" }>
  | { readonly kind: "record-state"; readonly type: string; readonly during?: "campaign" | "sprint"; readonly where?: Holding; readonly ids?: IdStarts } & Reaches;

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
  /** The place of the record type the program runs once for, and the places its intake reads. Left out when one run serves the whole business. */
  readonly subject?: { readonly place: string; readonly intake: readonly string[]; readonly evenEnded?: true };
  /** The role the element's mechanism names, once it is declared. Left out while the slot is a hole or a proposal (EE-487). */
  readonly mechanism?: string;
  /** The record routes its tasks write and those it carries from the workflow it replaced, sorted. */
  readonly writes: readonly string[];
  /** The places a written activity waits on that no earlier activity of the program makes, sorted. Left out when it is empty. */
  readonly needs?: readonly string[];
  /** The places its tasks make a first record of, sorted. A task that reads the place it writes only adds to what is there. Left out when it is empty. */
  readonly makes?: readonly string[];
  /** The places its tasks fill from Naive's own web search, sorted. No other agent may write a page's address there (EE-547). Left out when it is empty. */
  readonly searches?: readonly string[];
  /**
   * The record types the program's agent writes itself, sorted: those a generate, label or compute task has an act on.
   * A person task's act is written as the person and a carried type has no task yet, so neither counts. A function
   * agent's reach reads this list (../agents/reach.ts). Left out when it is empty.
   */
  readonly acts?: readonly string[];
  /** Which of its runs ask a model to write or judge: the intake, a subject's own run, or both. One with a step nobody has written counts, because it may. Left out when neither does, so the loop may start it where no model is named. */
  readonly asks_model?: readonly ("intake" | "subject")[];
};

/** Every program, and each old workflow key (`<function>/<workflow file>`) under the program key it became. */
export type ProgramFacts = { readonly programs: readonly ProgramFact[]; readonly renamed: Readonly<Record<string, string>> };

/** How the facts turn a handle into the name the readers use: the route a record type is written at, the place its records are read from, and a process's program key. */
export type Names = { readonly routeOf: (type: RecordHandle) => string; readonly placeOf: (type: RecordHandle) => string; readonly keyOf: (process: ElementId) => string; readonly roleOf?: (process: string) => string | null };

/** One record route as the route table lists it; only these fields are read here. */
export type RouteRow = { readonly kind: string; readonly route: string; readonly record?: string; readonly collection?: "list" | "item"; readonly view_of?: string };

/**
 * The route a program writes a record type at: its item route (`assets/leases/[id]`) when it is a collection, else
 * its one route (`support/policy`). Null when the route table has none for the type, and for a part of venture.json,
 * which only a person writes. Pure.
 */
export const writeRouteOf = (routes: readonly RouteRow[], type: string): string | null => {
  const own = routes.filter((r) => r.kind === "record" && r.record === type && !r.view_of);
  return (own.find((r) => r.collection === "item") ?? own.find((r) => !r.collection) ?? null)?.route ?? null;
};

/**
 * Whether a route reads a record type whole. A part of venture.json (`strategy/core` holds `venture-core`,
 * ../venture-views.ts) is its type's only route, so it does; a view of another route only narrows that one. Pure.
 */
export const readsWhole = (r: Pick<RouteRow, "view_of">): boolean => !r.view_of || r.view_of === "venture";

/** The place a record type's records are read from: its list route (`strategy/goals`) when it is a collection, else its one route. Null when it has none. Pure. */
export const placeRouteOf = (routes: readonly RouteRow[], type: string): string | null => {
  const own = routes.filter((r) => r.kind === "record" && r.record === type && readsWhole(r));
  return (own.find((r) => r.collection === "list") ?? own.find((r) => !r.collection) ?? null)?.route ?? null;
};

/** The record types one program's tasks write, with the routes of the types it carries, sorted. Pure. */
const writesOf = (p: Program, names: Names): string[] => [...new Set([
  ...Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap(writesOfTask)),
  ...(p.writes ?? []).map(names.routeOf),
])].toSorted();

/** The places a task reads. Pure. */
export const readsOf = (t: Task): readonly string[] => "reads" in t ? t.reads : t.kind === "judge" ? [t.judges] : t.kind === "sources" ? t.of : [];

/** The places a task makes a first record of: those it writes and does not read, or creates by its act. Pure. */
const madeBy = (t: Task): readonly string[] => { const reads = readsOf(t); return t.kind === "person" ? [] : writesOfTask(t).map((w) => w.replace(/\/\[id\]$/, "")).filter((w) => ("act" in t && t.act?.act === "create") || !reads.includes(w)); };

/** What a program waits on from elsewhere, and what it makes. An activity that waits on a record an earlier one makes waits on nobody else. Pure. */
export const suppliesOf = (p: Program): Pick<ProgramFact, "needs" | "makes"> => {
  const makes = new Set<string>(), needs = new Set<string>();
  for (const a of Object.values(p.activities)) {
    if (a.entry === unwritten) continue;
    for (const r of a.entry.reads) if (!makes.has(r)) needs.add(r);
    for (const t of Object.values(a.tasks)) for (const w of madeBy(t)) makes.add(w);
  }
  return { ...(needs.size ? { needs: [...needs].toSorted() } : {}), ...(makes.size ? { makes: [...makes].toSorted() } : {}) };
};

/** What a program runs once for: the type's place, and the places its intake reads beside it, sorted. Pure. */
const subjectOf = (p: Program, names: Names): Pick<ProgramFact, "subject"> => {
  if (!p.subject) return {};
  const place = names.placeOf(p.subject);
  const intake = partsOf(p, "intake").flatMap(({ id, tasks }) => { const a = p.activities[id]!; return [...a.entry.reads, ...tasks.flatMap((t) => readsOf(a.tasks[t]!))]; });
  return { subject: { place, intake: [...new Set(intake)].filter((x) => x !== place).toSorted(), ...(p.evenEnded ? { evenEnded: true as const } : {}) } };
};

/** Whether one run owes nothing, or has an activity with no task or a hole in it. Pure. */
const unwrittenIn = (p: Program, run: "intake" | "subject"): boolean => {
  const parts = partsOf(p, run);
  return !parts.length || parts.some(({ id, tasks }) => !tasks.length || tasks.some((t) => p.activities[id]!.tasks[t]!.kind === "hole"));
};

/** The record types the tasks an agent performs have an act on, by id, sorted. Pure. */
const actsOf = (p: Program): string[] => [...new Set(
  Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) => ((t.kind === "generate" || t.kind === "label" || t.kind === "compute") && t.act ? [t.act.record.id] : t.kind === "repository" ? [t.act.record.id, t.keeps.record.id] : []))),
)].toSorted();

/** The places a task that searches the web writes, sorted. Pure. */
const searchesOf = (p: Program): string[] => [...new Set(Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) => t.kind === "generate" && t.search ? writesOfTask(t).map((w) => w.replace(/\/\[id\]$/, "")) : [])))].toSorted();

/** One trigger as the readers name it: a record state's handle becomes the place its records are read from. Pure. */
const triggerFactOf = (t: ProgramTrigger, names: Names): TriggerFact => t.kind === "record-state" ? { ...t, type: names.placeOf(t.type) } : t;

/**
 * One program's facts, given the function it belongs to and how handles are named (the caller knows both, so nothing
 * here imports the runner or reads the route table). A program that names no trigger starts on request. Pure.
 */
export const factOf = (p: Program, fn: string, names: Names): ProgramFact => {
  const mechanism = names.roleOf?.(p.id) ?? null, acts = actsOf(p), searches = searchesOf(p), models = (["intake", "subject"] as const).filter((run) => asksModel(p, run) || unwrittenIn(p, run));
  const intake = new Map(p.subject ? partsOf(p, "intake").map((x) => [x.id, x.finishes ? true as const : "part" as const]) : []);
  return {
    key: `${fn}/${p.id}`,
    function: fn,
    process: p.id,
    title: p.title ?? p.id,
    triggers: p.triggers?.length ? p.triggers.map((t) => triggerFactOf(t, names)) : [{ kind: "request" }],
    requires: p.requires ? { ...(p.requires.meetings ? { meetings: p.requires.meetings.map(names.keyOf) } : {}), ...(p.requires.records ? { records: p.requires.records.map(names.placeOf) } : {}) } : {},
    activities: Object.entries(p.activities).map(([id, a]) => ({ id, title: a.title, tasks: Object.keys(a.tasks), ...(a.entry === unwritten ? {} : { written: true as const }), ...(intake.has(id) ? { intake: intake.get(id)! } : {}) })),
    ...subjectOf(p, names),
    ...(mechanism === null ? {} : { mechanism }),
    writes: writesOf(p, names),
    ...suppliesOf(p),
    ...(searches.length ? { searches } : {}),
    ...(acts.length ? { acts } : {}),
    ...(models.length ? { asks_model: models } : {}),
  };
};

/**
 * A key as a program key: an old workflow key the run log, a meeting, a time box or a config still names is read
 * under the program it became, and any other key is itself. Pure.
 */
export const programKeyOf = (facts: ProgramFacts, key: string): string => facts.renamed[key] ?? key;

/** Whether a program starts once and never again until its run finishes: the old intake. Pure. */
export const isOnce = (f: Pick<ProgramFact, "triggers">): boolean => f.triggers.some((t) => t.kind === "schedule" && t.every === "once");
