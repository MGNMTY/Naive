// The controls over what one action sets off (EE-484, docs/master/B15-programs/what-an-action-sets-off.md part 4), over
// the programs as written. Rule 2, condition AE-2: one action starts at most a fixed number of runs. Rule 3, condition
// AE-3: two programs one action starts never write one record type with no order between them. The check over the
// programs (../checks/check-programs.ts) fails on both, and `naive sets-off` prints both for one action. The edges are
// `causeEdges` of ./action-effects.ts, and rule 1, the loop check, walks the same ones (`startEdges`, `follows`).
//
//   fanOut(programs)(action)            the programs the action may start with no person in between, in any store
//   newRuns(programs)(action)           the ones of them it starts a new run of, which is what the cap counts (EE-607)
//   unorderedWriters(programs, started) the pairs of started programs that write one record type with no order between
//   controlProblems(programs, setting)  every action over the cap and every unordered pair, as the lines the check fails with
//   controlsOf(programs, setting, a)    both answers for one action, and `controlLines` as lines a person reads
//
// Whether a record exists and which programs have run is the store's, so for `fanOut` a read counts as an edge both ways.
// A program that only reads what was written gets no new run from it: a run of it that waits for the record goes on
// (./due.ts). So the cap does not count it, while the unordered writers check does, because two waiting runs that go on
// may write one record. `setsOff` says what one store gives. A program counts once: one run per process
// and subject (B15 8.4). How many subjects a write is about is not in the programs, so it is not counted.

import { fileURLToPath } from "node:url";
import { Effect, Graph, Schema } from "effect";
import { CannotRun, type NaiveError } from "../core/effect/errors.ts";
import { readJson } from "../core/effect/fs.ts";
import { describe } from "../core/effect/run.ts";
import type { While } from "./program/acts.ts";
import type { ProgramTrigger } from "./program/program.ts";
import { causeEdges, namedApart, overlap, startedBy, titleOf, type Action, type Cause, type CauseEdge, type ProgramRecords } from "./action-effects.ts";

/** One modify act as the check reads it (./program/acts.ts). */
export interface WriteStep { readonly owns: readonly string[], readonly raised: boolean, readonly asked: boolean, readonly ids?: readonly string[], readonly notIds?: readonly string[], readonly while?: While }
/** One record-state trigger as the controls read it (./program/program.ts): it waits for a state, or for one of its fields to change. */
export type Wait = Pick<Extract<ProgramTrigger, { readonly kind: "record-state" }>, "state" | "fields" | "where" | "ids">;
/** One program as the controls read it: its record types, and what stops, orders or keeps apart its runs. */
export interface ProgramAsWritten extends ProgramRecords {
  /** It has a step only a person takes, so it sends no edge. */
  readonly person: boolean,
  /** It starts only on a schedule, so it gets no edge. */
  readonly clocked: boolean,
  /** The programs it is declared to run after: the ones its `requires` names (EE-217). */
  readonly after: ReadonlySet<string>,
  /** Per record type it writes, the keys of the record its tasks own, or null when it writes the whole record. */
  readonly keys: ReadonlyMap<string, readonly string[] | null>,
  /** Per record type it listens for, each wait: what the record has to reach or change, and the values it has to hold. None says nothing about them, so any write may start it. */
  readonly waits?: ReadonlyMap<string, readonly Wait[]>,
  /** The record types it is listed to write and no task of it writes yet, so nothing says yet which records they will be. */
  readonly planned?: ReadonlySet<string>,
  /** The record types it only ever makes new records of (a create act), so no write of its lands on a record another holds. */
  readonly creates: ReadonlySet<string>,
  /** The record types every write of which carries an act, each with the fields its modify acts change, of any record and of only the records it raised itself. None for a type it only makes new records of. `asked` are the ones of them that only a person's answer changes. `steps` are its modify acts one by one. */
  readonly changes?: ReadonlyMap<string, { readonly any: readonly string[], readonly raised: readonly string[], readonly asked?: readonly string[], readonly steps?: readonly WriteStep[] }>,
}
export type AsWritten = ReadonlyMap<string, ProgramAsWritten>;

/** Two started programs that write one record type with no order between them, the lower id first. */
export interface Race { readonly record: string, readonly writers: readonly [string, string] }

const ActionShape = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("start"), program: Schema.String }),
  Schema.Struct({ kind: Schema.Literal("write"), record: Schema.String }),
]);
/** The cap a person sets and the actions agreed to pass it (fan-out.json). */
export const FanOutSetting = Schema.Struct({ says: Schema.String, cap: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)), exceptions: Schema.Array(Schema.Struct({ action: ActionShape, why: Schema.String })) });
export type FanOutSetting = typeof FanOutSetting.Type;
export const FAN_OUT = "packages/naive/src/engine/fan-out.json";

/** Both controls for one action. */
export interface Controls {
  readonly action: Action,
  readonly fan_out: { readonly runs: number, readonly programs: readonly string[], readonly cap: number, readonly excepted: boolean },
  readonly unordered: readonly Race[],
}

const byString = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** What can be reached from any of the given ids, themselves included, along the edges `next` gives. Pure. */
const reacher = (next: ReadonlyMap<string, Iterable<string>>): ((_from: Iterable<string>) => string[]) => {
  const index = new Map<string, Graph.NodeIndex>();
  const graph = Graph.directed<string, null>((m) => {
    for (const id of next.keys()) index.set(id, Graph.addNode(m, id));
    for (const [from, tos] of next) for (const to of tos) if (index.has(to)) Graph.addEdge(m, index.get(from)!, index.get(to)!, null);
  });
  return (from) => [...Graph.values(Graph.bfs(graph, { start: [...from].flatMap((id) => index.get(id) ?? []) }))];
};

/** The edges by which one program starts another with no person or clock between: a program with a person step sends none, and one that starts only on a schedule gets none. Pure. */
export const startEdges = (programs: AsWritten): CauseEdge[] =>
  causeEdges(programs).filter((e) => !programs.get(e.from)!.person && !programs.get(e.to)!.clocked);

/**
 * Whether two edges are one read seen both ways: a program asks for a record type, and the writer it asked starts it
 * with a write of the same type. The record is either missing and asked for, or there and rewritten, never both. A stale
 * re-run is one read with the request for any record type of the same writer: the writer has run, so it is not asked.
 */
const oneRead = (e: CauseEdge, f: CauseEdge): boolean => e.from === f.to && e.to === f.from && (e.cause === "request") !== (f.cause === "request")
  && (e.record === f.record || e.cause === "stale" || f.cause === "stale");

/** Whether a stale edge carries the record a request asked for (EE-490): that record was missing, so nothing had computed from it. */
const wasMissing = (e: CauseEdge, f: CauseEdge): boolean => e.cause === "request" && f.cause === "stale" && e.record === f.record;

/** Whether edge `f` may follow edge `e` on one chain: it leaves where `e` arrives, the two are not one read, and `f` does not carry the record `e` asked for. Pure. */
export const follows = (e: CauseEdge, f: CauseEdge): boolean => f.from === e.to && !oneRead(e, f) && !wasMissing(e, f);

/** Every action the programs name: each program starting, and each record type one of them writes, reads or listens for being written. Pure. */
export const everyAction = (programs: AsWritten): Action[] => [
  ...[...programs.keys()].sort(byString).map((program): Action => ({ kind: "start", program })),
  ...[...new Set([...programs.values()].flatMap((p) => [...p.writes, ...p.reads, ...p.listens]))].sort(byString).map((record): Action => ({ kind: "write", record })),
];

/** One write of a record: a new one or a change of one that stands, the state it takes it into, if any, and the id and values of the record. */
interface OneWrite { readonly id?: string, readonly made: boolean, readonly state?: string, readonly holds: Readonly<Record<string, string>> }

/** Whether one write is what a wait is for, as the runner reads it (`starts` in ./due.ts). A write may change every field at once. Pure. */
const isFor = (w: Wait, write: OneWrite): boolean => Object.entries(w.where ?? {}).every(([field, values]) => values.includes(write.holds[field] ?? "")) && (!w.ids || w.ids.some((id) => write.id?.startsWith(id)))
  && (w.fields ? !write.made : w.state === write.state || w.state === "created" && write.made);

/** Every write that differs to some wait: each state a wait names or none, with each value the waits name in each field, of a record named each way they name one. Pure. */
const writesOf = (waits: readonly Wait[]): readonly OneWrite[] => {
  const named = new Map<string, Set<string>>();
  for (const [field, values] of waits.flatMap((w) => Object.entries(w.where ?? {}))) named.set(field, new Set([...(named.get(field) ?? []), ...values]));
  const held = [...named].reduce<readonly OneWrite["holds"][]>((all, [field, values]) => all.flatMap((h) => [...values].map((v) => ({ ...h, [field]: v }))), [{}]);
  const states = [undefined, ...new Set(waits.flatMap((w) => (w.state === undefined || w.state === "created" ? [] : [w.state])))];
  const starts = [...new Set(waits.flatMap((w) => w.ids ?? []))], ids = starts.length ? starts : [undefined];
  return [true, false].flatMap((made) => states.flatMap((state) => held.flatMap((holds) => ids.map((id) => ({ made, holds, ...(id === undefined ? {} : { id }), ...(state === undefined ? {} : { state }) })))));
};

/** What each single write of a record type may start, of the programs that listen for it: the ones that differ, each once. A program that does not say what it waits for is started by any. Pure. */
const startsOf = (programs: AsWritten, record: string, started: readonly string[]): readonly (readonly string[])[] => {
  const waitsOf = (id: string): readonly Wait[] | undefined => programs.get(id)!.waits?.get(record);
  const each = writesOf(started.flatMap((id) => waitsOf(id) ?? [])).map((write) => started.filter((id) => waitsOf(id)?.some((w) => isFor(w, write)) ?? true));
  return [...new Map(each.map((ids) => [ids.join(" "), ids])).values()];
};

/**
 * The programs reached from an action down every chain of edges of these causes, its own included, sorted. With
 * `oneWrite`, a write counts as the one write it is, and the answer is what the write that starts the most of them starts. Pure.
 */
const reachedBy = (causes: ReadonlySet<Cause>, oneWrite: boolean) => (programs: AsWritten): ((_action: Action) => readonly string[]) => {
  // A chain is a walk over the edges, because what may follow an edge depends on the edge (`follows`), not only on where it arrives.
  const edges = startEdges(programs).filter((e) => causes.has(e.cause));
  const leaving = new Map<string, number[]>();
  for (const [i, e] of edges.entries()) leaving.set(e.from, [...(leaving.get(e.from) ?? []), i]);
  const reached = reacher(new Map(edges.map((e, i) => [String(i), (leaving.get(e.to) ?? []).filter((j) => follows(e, edges[j]!)).map(String)])));
  return (action) => {
    const first = action.kind === "start" ? [action.program].filter((p) => programs.has(p))
      : startedBy(programs, action.record).flatMap((s) => (!causes.has(s.cause) || programs.get(s.program)!.clocked ? [] : [s.program]));
    const all = (some: readonly string[]): readonly string[] => [...new Set([...some, ...reached(some.flatMap((p) => leaving.get(p) ?? []).map(String)).map((i) => edges[Number(i)]!.to)])].sort(byString);
    return oneWrite && action.kind === "write" ? startsOf(programs, action.record, first).map(all).reduce((most, ids) => (ids.length > most.length ? ids : most), []) : all(first);
  };
};

/** The programs an action may start with no person in between, its own included, sorted: a new run, or a waiting one that goes on because a record it reads was written. Pure. */
export const fanOut = reachedBy(new Set<Cause>(["record-state", "request", "stale"]), false);
/** The ones it starts a new run of: each that listens for what was written, and the one writer a missing record is asked of. The cap counts these (EE-607), and a write as one write. Pure. */
export const newRuns = reachedBy(new Set<Cause>(["record-state", "request"]), true);


/**
 * Whether two steps never undo each other because the record is handed on between them (EE-646): both say in which states of
 * one field they write, and either they share none, or one of them takes the record over, which is to say that its own change leaves it in
 * a state the other does not write in. The runner holds each to what it says at the write itself. Two steps whose
 * names fit no record of the other are apart as well, and so are two of which one changes only records the other leaves alone. Pure.
 */
const handsOn = (x: WriteStep, y: WriteStep): boolean => {
  const spares = (one: WriteStep, other: WriteStep): boolean => other.ids !== undefined && other.ids.every((id) => one.notIds?.some((start) => id.startsWith(start)));
  if (namedApart(x.ids, y.ids) || spares(x, y) || spares(y, x)) return true;
  const v = x.while, w = y.while;
  if (!v || !w || v.field !== w.field) return false;
  const outOf = (states: readonly string[] | undefined, other: While): boolean => states !== undefined && !states.some((s) => other.is.includes(s));
  return outOf(v.is, w) || outOf(v.leaves, w) || outOf(w.leaves, v);
};

/**
 * Whether two programs never write one key of one record: both only make new records of the type, or each says which keys
 * its tasks own and none is shared, or each says how its records are named and no name fits both, or
 * every write of both carries an act and they change no field both do except on the records each raised itself, whether or not one also makes new records (EE-608), and except a field only a person's answer changes in both, because the second question is put again by what stands then (EE-618), or step by step none of theirs meet in one state of the record, because one hands it on to the other (EE-646), or one only lists the type
 * and no task of it writes one (EE-617). A create never lands on a record that is there, so the second of two asks for one id
 * changes nothing (./program/acts.ts). Pure.
 */
const keptApart = (a: ProgramAsWritten, b: ProgramAsWritten, record: string): boolean => {
  if (a.planned?.has(record) || b.planned?.has(record)) return true;
  if (a.creates.has(record) && b.creates.has(record)) return true;
  if (namedApart(a.ids?.get(record), b.ids?.get(record))) return true;
  const p = a.changes?.get(record), q = b.changes?.get(record), bothAsk = (k: string, l: string) => Boolean(p?.asked?.includes(k) && q?.asked?.includes(l));
  // A record one makes while the other changes the type is not lost: before a run says done it looks once more for new ones (EE-606).
  const clash = (k: string, l: string) => overlap(k, l) && !bothAsk(k, l);
  if (p && q && !p.any.some((k) => [...q.any, ...q.raised].some((l) => clash(k, l))) && !p.raised.some((k) => q.any.some((l) => clash(k, l)))) return true;
  // The same question step by step, for programs of which a step says in which states it writes (EE-646).
  if (p?.steps && q?.steps && !p.steps.some((x) => q.steps!.some((y) => !(x.raised && y.raised) && !handsOn(x, y) && x.owns.some((k) => y.owns.some((l) => clash(k, l)))))) return true;
  const x = a.keys.get(record), y = b.keys.get(record);
  return Boolean(x && y && !x.some((k) => y.some((l) => overlap(k, l))));
};

/**
 * The unordered writers among the programs one action starts. A program is declared to run after another in two ways: its
 * record-state trigger names a record type the other writes, or its `requires` names the other, directly or through
 * programs between. A trigger declares it whether or not a person acts between, because the write wakes it either way. A
 * read declares no order. Pure.
 */
export const unorderedWriters = (programs: AsWritten, started: readonly string[]): Race[] => {
  const writers = new Map<string, string[]>();
  for (const id of [...started].sort(byString)) for (const r of programs.get(id)!.writes) writers.set(r, [...(writers.get(r) ?? []), id]);
  const shared = [...writers].filter(([, ids]) => ids.length > 1).sort((a, b) => byString(a[0], b[0]));
  if (!shared.length) return [];
  const required = reacher(new Map([...programs].map(([id, p]) => [id, p.after])));
  const then = new Map(started.map((id) => [id, new Set<string>()]));
  for (const id of started) for (const before of required([id])) if (before !== id) then.get(before)?.add(id);
  for (const e of causeEdges(programs)) if (e.cause === "record-state") then.get(e.from)?.add(e.to);
  const later = reacher(then);
  const after = new Map(started.map((id) => [id, new Set(later([id]))]));
  return shared.flatMap(([record, ids]) => ids.flatMap((a, i) => ids.slice(i + 1).flatMap((b): Race[] =>
    after.get(a)!.has(b) || after.get(b)!.has(a) || keptApart(programs.get(a)!, programs.get(b)!, record) ? [] : [{ record, writers: [a, b] }])));
};

const sameAction = (a: Action, b: Action): boolean => a.kind === "start" ? b.kind === "start" && a.program === b.program : b.kind === "write" && a.record === b.record;
const isExcepted = (setting: FanOutSetting, action: Action): boolean => setting.exceptions.some((x) => sameAction(x.action, action));

/** Every rule, as the lines the check fails with. An unordered pair is named once, with the first action that starts both. Pure. */
export const controlProblems = (programs: AsWritten, setting: FanOutSetting): string[] => {
  const reached = fanOut(programs), counted = newRuns(programs), actions = everyAction(programs);
  const seen = new Set<string>();
  const problems = actions.flatMap((action) => {
    const started = counted(action), over = started.length > setting.cap, excepted = isExcepted(setting, action);
    return [
      ...(over && !excepted ? [`${titleOf(action)} starts ${started.length} runs with no person in between, more than the cap of ${setting.cap} in ${FAN_OUT}: ${started.join(", ")} (B15 AE-2)`] : []),
      ...(!over && excepted ? [`${titleOf(action)} is no longer over the cap of ${setting.cap}, so take it off the exceptions in ${FAN_OUT} (B15 AE-2)`] : []),
      ...unorderedWriters(programs, reached(action)).flatMap(({ record, writers: [a, b] }) => {
        const key = `${record} ${a} ${b}`;
        if (seen.has(key)) return [];
        seen.add(key);
        return [`unordered writers: ${titleOf(action)} starts ${a} and ${b}, which both write ${record}; make one require the other or listen for a record it writes, have each own different keys, have every write of both carry an act and change different fields, let only a person's answer change the field both do, or have each act say how its records are named (B15 AE-3)`];
      }),
    ];
  });
  return [...problems, ...setting.exceptions.filter((x) => !actions.some((a) => sameAction(a, x.action))).map((x) => `${titleOf(x.action)} is on the exceptions in ${FAN_OUT}, and no program names it (B15 AE-2)`)];
};

/** Both controls for one action. Pure. */
export const controlsOf = (programs: AsWritten, setting: FanOutSetting, action: Action): Controls => {
  const started = newRuns(programs)(action);
  return { action, fan_out: { runs: started.length, programs: started, cap: setting.cap, excepted: isExcepted(setting, action) }, unordered: unorderedWriters(programs, fanOut(programs)(action)) };
};

/** The two controls as lines a person reads. Pure. */
export const controlLines = ({ fan_out: f, unordered }: Controls): string[] => [
  `Fan-out: at most ${f.runs} run${f.runs === 1 ? "" : "s"} in any store with no person in between, ${f.runs > f.cap ? "over" : "within"} the cap of ${f.cap}${f.excepted ? ", an agreed exception" : ""}${f.runs ? `: ${f.programs.join(", ")}` : ""}`,
  `Unordered writers of one record type (${unordered.length}):${unordered.map((r) => ` ${r.record} by ${r.writers.join(" and ")}`).join(";")}`,
];

/** The cap and its exceptions, read from fan-out.json. */
export const readFanOut = Effect.fn("readFanOut")(function* (): Effect.fn.Return<FanOutSetting, NaiveError, "kernel/Files"> {
  const raw = yield* readJson(fileURLToPath(new URL("./fan-out.json", import.meta.url))).pipe(Effect.mapError((e) => new CannotRun({ message: `${FAN_OUT}: ${describe(e)}`, cause: e })));
  return yield* Schema.decodeUnknownEffect(FanOutSetting)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${FAN_OUT}: ${String(e)}`, cause: e })));
});
