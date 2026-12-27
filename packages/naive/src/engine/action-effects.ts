// What one action sets off (EE-484, docs/master/B15-programs/what-an-action-sets-off.md). One pure query over the
// element graph (EE-188) and the document kinds' sections. An action is a program starting or a record of one type
// being written. The answer says which programs start and by which cause, how many runs, how deep and how wide,
// which chains pass a person step first, any loop, any record type two started programs write, the record types
// written, and each document kind those records move, with its sections filled before and after.
//
//   setsOff(world, action)   the answer; reads only, the same inputs give the same answer
//   personPrograms(workflows)   the programs with a person step, for `world.person`
//   documentSections(catalog)   each document kind's sections with the record types they read, for `world.documents`
//
// `naive sets-off` (../interfaces/cli/sets-off.ts) prints the answer for the shipped programs over an empty store.
//
// Three causes start a program:
//
//   record-state   it listens for a record type a started program writes
//   request        a started program reads a record type that does not exist yet, so its owner's program is asked: the one
//                  program that writes it, and none when several write it or none does
//   stale          it has run before and reads a record type a started program writes, so it runs again
//
// A program with a person step is a break: the programs it sets off are listed with `after_person`, and they are not
// counted in `runs`. The two edge rules (what a write starts, whom a missing read asks) also make `causeEdges`, which the
// controls over the programs read: the loop check (`unionCycles` in ../checks/check-programs.ts, condition AE-1), the
// fan-out cap and the unordered writers check (./action-controls.ts, AE-2 and AE-3). The document completion event and
// emphasis are later builds.

import { recordPaths, recordTypesOf } from "./document-sources.ts";
import type { RecordPaths } from "./document-sources.ts";
import { toJson } from "./element-graph.ts";
import type { ElementGraph, GraphWorkflow } from "./element-graph.ts";
import type { DocumentCatalog } from "../records/types/records.d.ts";

/** The action asked about: a program (`<function>/<process>`) starts, or a record of one type is written. */
export type Action = { readonly kind: "start", readonly program: string } | { readonly kind: "write", readonly record: string };
export type Cause = "record-state" | "request" | "stale";
/** One program the action starts. `by` is the program whose write or read caused it, null for the action itself. */
export interface Started {
  readonly program: string,
  readonly cause: Cause | "action",
  readonly by: string | null,
  /** The record type that carried the cause, null for the action's own program. */
  readonly record: string | null,
  /** Steps from the action: 0 for the action's own program. */
  readonly depth: number,
  /** True when a program earlier on its chain has a person step, so it starts only after a person acts. */
  readonly after_person: boolean,
}
/** One document kind and the record types each of its sections reads. A section that reads none is not listed. */
export interface DocumentSections { readonly document: string, readonly sections: readonly { readonly id: string, readonly records: readonly string[] }[] }
/** Everything the query reads. */
export interface World {
  readonly graph: ElementGraph,
  readonly documents: readonly DocumentSections[],
  /** The programs with a person step, as `<function>/<process>`. */
  readonly person: ReadonlySet<string>,
  /** The record types the store holds at least one record of. */
  readonly existing: ReadonlySet<string>,
  /** The programs that have finished a run. */
  readonly ran: ReadonlySet<string>,
}
/** One document kind the action moves: its sections that read records, how many are filled before and after. */
export interface Moved { readonly document: string, readonly sections: number, readonly before: number, readonly after: number, readonly completes: boolean }
export interface SetsOff {
  readonly action: Action,
  /** Every program started, the action's own first, then by depth and id. A program is listed once, at its least depth. */
  readonly started: readonly Started[],
  /** The programs that start with no person in between, the action's own included. */
  readonly runs: number,
  /** The programs that start only after a person acts. */
  readonly runs_after_person: number,
  readonly depth: number,
  /** The most programs at one depth. */
  readonly width: number,
  /** Each chain that comes back to a program already on it, as the programs in order, ending with the repeat. */
  readonly loops: readonly (readonly string[])[],
  /** Each record type two or more started programs write, with the writers. */
  readonly races: readonly { readonly record: string, readonly writers: readonly string[] }[],
  /** The record types the started programs write, sorted. */
  readonly records: readonly string[],
  /** The document kinds with a section that reads a written record type, sorted by id. */
  readonly documents: readonly Moved[],
}

const byString = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** What one program writes, reads and listens for, as record types. */
export interface ProgramRecords {
  readonly writes: ReadonlySet<string>,
  readonly reads: ReadonlySet<string>,
  readonly listens: ReadonlySet<string>,
  /** Per record type it listens for by field alone, the fields. Any other write of the type starts nothing, as when it runs (./due.ts). */
  readonly wakes?: ReadonlyMap<string, readonly string[]>,
  /** Per record type it writes, the fields its tasks change: none for a type it only makes records of or only lists. Left out when it may change any. */
  readonly sets?: ReadonlyMap<string, readonly string[]>,
  /** Per record type every one of its writes names records for (an act's `ids`), how their ids begin. The runner refuses any other. */
  readonly ids?: ReadonlyMap<string, readonly string[]>,
  /** Per record type every one of its waits names records for, how their ids begin. No other record of the type starts it. */
  readonly waitsForIds?: ReadonlyMap<string, readonly string[]>,
}
/** One way a program may start another: `from`'s write or missing read starts `to`, carried by one record type. */
export interface CauseEdge { readonly from: string, readonly to: string, readonly cause: Cause, readonly record: string }

/** Whether one key of a record is the other or lies inside it, as dotted paths. Pure. */
export const overlap = (a: string, b: string): boolean => a === b || a.startsWith(`${b}.`) || b.startsWith(`${a}.`);

/** Whether no name fits both of two lists of how ids begin. Pure. */
export const namedApart = (m: readonly string[] | undefined, n: readonly string[] | undefined): boolean => Boolean(m && n && !m.some((k) => n.some((l) => k.startsWith(l) || l.startsWith(k))));

/** Whether a write by one program can start another that listens for fields: it changes one of them, or may change any. Pure. */
const reaches = (by: ProgramRecords, to: ProgramRecords, record: string): boolean => {
  const set = by.sets?.get(record), waits = to.wakes?.get(record);
  return !set || !waits || set.some((k) => waits.some((l) => overlap(k, l)));
};

/** The programs a write of one record type may start: each that listens for it, and each other that reads it. Pure. */
export const startedBy = (facts: ReadonlyMap<string, ProgramRecords>, record: string): { readonly program: string, readonly cause: Cause }[] =>
  [...facts].flatMap(([program, f]) => (f.listens.has(record) || f.reads.has(record) ? [{ program, cause: f.listens.has(record) ? "record-state" : "stale" }] : []));
/**
 * The program asked for a missing record of one type, or none. A request goes to the type's owner, the lowest common
 * ancestor of its writers (T8), and the owner's program answers it. With one writer that is the writer. Two writers meet
 * above level 3, at an element with no program of its own, so the request waits there and starts nothing. A type no
 * program writes has no owner, so its request becomes a need (the inputs view, 4.1) and starts nothing either. Pure.
 */
const askedFor = (facts: ReadonlyMap<string, ProgramRecords>, record: string): readonly string[] => {
  const writers = [...facts].flatMap(([program, f]) => (f.writes.has(record) ? [program] : []));
  return writers.length === 1 ? writers : [];
};

/**
 * Every edge by which one program may start another, over the programs as written: a write starts what listens for the
 * record type and re-runs what reads it, and a read asks what writes it. A program that says which fields wake it is
 * started by a write of one of them alone, and one that says which records it waits for by a write of those. Whether the record exists and which programs
 * have run is the store's, so `setsOff` narrows these two rules by its `world` and a check over the programs does not. A
 * program starts itself by none. Pure.
 */
export function causeEdges(facts: ReadonlyMap<string, ProgramRecords>): CauseEdge[] {
  return [...facts].flatMap(([from, f]) => [
    ...[...f.writes].flatMap((record) => startedBy(facts, record).filter(({ program }) => reaches(f, facts.get(program)!, record)).flatMap(({ program, cause }): CauseEdge[] => {
      // None of the records this one writes is one the other waits for, so it starts nothing. If the other reads the type, what it read is still older.
      const to = facts.get(program)!, apart = cause === "record-state" && namedApart(f.ids?.get(record), to.waitsForIds?.get(record));
      return apart && !to.reads.has(record) ? [] : [{ from, to: program, cause: apart ? "stale" : cause, record }];
    })),
    ...[...f.reads].flatMap((record) => askedFor(facts, record).map((to): CauseEdge => ({ from, to, cause: "request", record }))),
  ]).filter((e) => e.from !== e.to);
}

/** The programs with a step only a person takes. Pure. */
export function personPrograms(workflows: readonly GraphWorkflow[]): Set<string> {
  return new Set(workflows.filter((w) => w.steps.some((s) => s.engine === "person")).map((w) => `${w.function}/${w.id}`));
}

/** Per program, the record types it writes, reads and listens for, read off the graph's edges through its routes. */
function programFacts(g: ElementGraph): Map<string, ProgramRecords> {
  const { nodes, edges } = toJson(g);
  const resolves = new Map<string, string[]>();
  for (const e of edges) if (e.kind === "resolves") resolves.set(e.from, [...(resolves.get(e.from) ?? []), e.to.slice("record:".length)]);
  const facts = new Map<string, { writes: Set<string>, reads: Set<string>, listens: Set<string> }>();
  for (const n of nodes) if (n.kind === "workflow") facts.set(n.id, { writes: new Set(), reads: new Set(), listens: new Set() });
  for (const e of edges) {
    if (e.kind !== "writes" && e.kind !== "reads" && e.kind !== "listens") continue;
    const f = e.from.startsWith("workflow:") ? facts.get(e.from.slice("workflow:".length)) : undefined;
    if (f) for (const r of resolves.get(e.to) ?? []) f[e.kind].add(r);
  }
  return facts;
}

/** What one action sets off. Pure. */
export function setsOff(world: World, action: Action): SetsOff {
  const facts = programFacts(world.graph);
  const started = new Map<string, Started & { readonly chain: readonly string[] }>();
  const loops: string[][] = [];
  const written = new Set<string>(action.kind === "write" ? [action.record] : []);
  type Next = Started & { readonly chain: readonly string[] };
  const queue: Next[] = [];
  /** The programs a write of one record type starts: its listeners, and its readers that have run. */
  const fromWrite = (record: string, by: string | null, depth: number, after: boolean, chain: readonly string[]): Next[] => startedBy(facts, record)
    .filter((s) => s.program !== by && (s.cause !== "stale" || world.ran.has(s.program)))
    .map((s): Next => ({ ...s, by, record, depth, after_person: after, chain }));
  if (action.kind === "start") { if (facts.has(action.program)) queue.push({ program: action.program, cause: "action", by: null, record: null, depth: 0, after_person: false, chain: [] }); }
  else queue.push(...fromWrite(action.record, null, 1, false, []));
  while (queue.length) {
    queue.sort((a, b) => a.depth - b.depth || byString(a.program, b.program) || byString(a.cause, b.cause));
    const next = queue.shift()!;
    if (next.chain.includes(next.program)) { loops.push([...next.chain, next.program]); continue; }
    if (started.has(next.program)) continue;
    started.set(next.program, next);
    const f = facts.get(next.program)!;
    const chain = [...next.chain, next.program];
    const after = next.after_person || world.person.has(next.program);
    for (const r of [...f.reads].sort(byString)) {
      if (world.existing.has(r) || written.has(r)) continue;
      for (const p of askedFor(facts, r)) if (p !== next.program) queue.push({ program: p, cause: "request", by: next.program, record: r, depth: next.depth + 1, after_person: next.after_person, chain });
    }
    for (const r of [...f.writes].sort(byString)) { written.add(r); queue.push(...fromWrite(r, next.program, next.depth + 1, after, chain)); }
  }
  const list = [...started.values()].map(({ chain: _chain, ...s }): Started => s);
  const perDepth = new Map<number, number>();
  for (const s of list) perDepth.set(s.depth, (perDepth.get(s.depth) ?? 0) + 1);
  const writers = new Map<string, string[]>();
  for (const s of list) for (const r of facts.get(s.program)!.writes) writers.set(r, [...(writers.get(r) ?? []), s.program]);
  const filled = (have: (_r: string) => boolean, d: DocumentSections): number => d.sections.filter((x) => x.records.length > 0 && x.records.every(have)).length;
  const documents = world.documents.map((d): Moved => {
    const sections = d.sections.filter((x) => x.records.length > 0).length;
    const before = filled((r) => world.existing.has(r), d), after = filled((r) => world.existing.has(r) || written.has(r), d);
    return { document: d.document, sections, before, after, completes: before < sections && after === sections };
  }).filter((m) => m.after > m.before).sort((a, b) => byString(a.document, b.document));
  const seen = new Set<string>();
  return {
    action,
    started: list,
    runs: list.filter((s) => !s.after_person).length,
    runs_after_person: list.filter((s) => s.after_person).length,
    depth: Math.max(0, ...list.map((s) => s.depth)),
    width: Math.max(0, ...perDepth.values()),
    loops: loops.sort((a, b) => byString(a.join(), b.join())).filter((l) => !seen.has(l.join()) && Boolean(seen.add(l.join()))),
    races: [...writers].filter(([, w]) => w.length > 1).map(([record, w]) => ({ record, writers: [...w].sort(byString) })).sort((a, b) => byString(a.record, b.record)),
    records: [...written].sort(byString),
    documents,
  };
}

/** Each document kind of the catalog with the record types each section reads. A section that reads none is left out. Pure. */
export function documentSections(c: Pick<DocumentCatalog, "kinds">, types: readonly RecordPaths[] = recordPaths()): DocumentSections[] {
  return c.kinds.map((k) => ({
    document: k.id,
    sections: k.sections.flatMap((s) => { const records = s.from === undefined ? [] : recordTypesOf(s.from, types); return records.length ? [{ id: s.id, records }] : []; }),
  }));
}

/** An action as a sentence starts with it. Pure. */
export const titleOf = (a: Action): string => (a.kind === "start" ? `Starting ${a.program}` : `Writing a ${a.record} record`);

/** The answer as lines a person reads. Pure. */
export function lines(r: SetsOff): string[] {
  const out = [`${titleOf(r.action)} sets off ${r.runs} run${r.runs === 1 ? "" : "s"}, and ${r.runs_after_person} more after a person acts; depth ${r.depth}, widest step ${r.width}.`];
  for (const s of r.started) out.push(`  ${"  ".repeat(s.depth)}${s.program}${s.cause === "action" ? "" : `  ${s.cause}, ${s.record} from ${s.by ?? "the action"}`}${s.after_person ? "  (after a person)" : ""}`);
  out.push(`Loops (${r.loops.length}):${r.loops.map((l) => ` ${l.join(" -> ")}`).join(";")}`);
  out.push(`Record types two started programs write (${r.races.length}):${r.races.map((x) => ` ${x.record} by ${x.writers.join(" and ")}`).join(";")}`);
  out.push(`Record types written (${r.records.length}): ${r.records.join(", ")}`);
  out.push(`Documents moved (${r.documents.length}):`);
  for (const d of r.documents) out.push(`  ${d.document}: ${d.before} of ${d.sections} sections filled becomes ${d.after} of ${d.sections}${d.completes ? ", complete" : ""}`);
  return out;
}
