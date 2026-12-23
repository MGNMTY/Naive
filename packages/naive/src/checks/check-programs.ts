// Checks the programs (B15, EE-340, plan row B4): every level 3 process has exactly one program and nothing else
// does; a program's activities are its level 4 children or numbered <process>.N<k>, and its tasks their level 5
// children or <activity>.N<k>; every hand-written code step (packages/naive/src/functions/code-steps.ts) is attached to
// exactly one program, unless packages/naive/src/checks/programs.json lists it as waiting; and per function the holes
// of the programs do not grow past that file's baseline, which only shrinks. Where a process's inputs and outputs are
// settled, the program and the element must agree both ways (`contractProblems`): what a task reads or writes is among
// the element's inputs and outputs, and a program with no hole left writes every stored output and reads every input.
// Every step a task expands to keeps the levels view's operation-to-engine table (B1, functions/metamodel/level-limits.ts).
// Record-state triggers that start each other in a loop with no schedule or person step between fail (`triggerCycles`,
// B15 run lifecycle 8.3, model TriggerCycle.tla). So do record-state, request and stale edges that together lead back to a
// program already on the path (`unionCycles`, EE-484 condition AE-1, model ActionEffects.tla). An action that starts more
// runs than the cap in packages/naive/src/engine/fan-out.json fails, and so do two programs one action starts that write
// one record type with no order between them (`controlProblems`, conditions AE-2 and AE-3, model FanOut.tla).
//
//   node packages/naive/src/checks/check-programs.ts         check
//   node packages/naive/src/checks/check-programs.ts --fix   lower the baseline to today's counts, never raise it
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { describe, runMain } from "../core/effect/run.ts";
import { settled, type Element } from "../functions/metamodel/element.ts";
import { controlProblems, everyAction, fanOut, follows, readFanOut, startEdges, type AsWritten } from "../engine/action-controls.ts";
import type { CauseEdge } from "../engine/action-effects.ts";
import type { CodeStep } from "../engine/program/code.ts";
import { holesOf, stepsOf, type Program } from "../engine/program/program.ts";
import { isRecordRef } from "../records/record-type.ts";
import { cyclesOf } from "./check-requirements.ts";
import { programEngineProblems } from "../functions/metamodel/level-limits.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const BASELINE = "packages/naive/src/checks/programs.json";

/** The baseline: holes per function by APQC category number, and the code steps that wait, with why. */
export type Baseline = { readonly says: string; readonly holes: Readonly<Record<string, number>>; readonly waiting: readonly { readonly key: string; readonly why: string }[] };

/** A code step's key: the workflow and the step it came from, and its kind. */
const keyOf = (c: Pick<CodeStep, "from" | "step" | "kind">): string => `${c.from}#${c.step}#${c.kind}`;

/** Every code step a program attaches: rule tasks, activity tests and the unplaced list. Pure. */
export const attachedOf = (p: Program): readonly CodeStep[] => [
  ...Object.values(p.activities).flatMap((a) => [...(a.when ?? []), ...Object.values(a.tasks).flatMap((t) => t.kind === "rule" ? [t.code] : [])]),
  ...(p.unplaced ?? []),
];

/** Holes per function, keyed by APQC category number. Pure. */
export const holeCounts = (programs: readonly Program[]): Record<string, number> => {
  const c: Record<string, number> = {};
  for (const p of programs) { const f = p.id.split(".")[0] ?? "0"; c[f] = (c[f] ?? 0) + holesOf(p).length; }
  return c;
};

const numbered = (parent: string, id: string): boolean => new RegExp(`^${parent.replaceAll(".", "\\.")}\\.N[1-9][0-9]*$`).test(id);

/** Every rule, pure, so a test can break each one on a copy. */
/** One record route as the route table lists it; only these fields are read here. */
export type RouteRow = { readonly kind: string; readonly route: string; readonly record?: string; readonly view_of?: string };

/**
 * The record type a place names. A task names what it reads and writes by place (`purpose/competitor`, the route its
 * records are listed at) and a carried write by its item route (`purpose/competitor/[id]`); the route table says
 * which record type lives there. Null when no record route is at the place. Pure.
 */
export const typeOfPlace = (routes: readonly RouteRow[], place: string): string | null =>
  routes.find((r) => r.kind === "record" && r.record !== undefined && !r.view_of && (r.route === place || r.route === place.replace(/\/\[id\]$/, "")))?.record ?? null;

/** The places a program reads and the places it writes, each once, in order. Pure. */
export const placesOf = (p: Program): { readonly reads: readonly string[], readonly writes: readonly string[], readonly carried: readonly unknown[] } => {
  const acts = Object.values(p.activities), tasks = acts.flatMap((a) => Object.values(a.tasks));
  return {
    reads: [...new Set([
      ...(p.inputs ?? []).map((i) => i.type),
      ...acts.flatMap((a) => [...a.entry.reads, ...a.exit.reads]),
      ...tasks.flatMap((t) => t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" || t.kind === "send" ? t.reads : t.kind === "judge" ? [t.judges] : t.kind === "sources" ? t.of : []),
    ])],
    writes: [...new Set(tasks.flatMap((t) => t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" ? [t.writes] : []))],
    carried: p.writes ?? [],
  };
};

/**
 * A program and its element agree both ways (the element contract view's structural proof; EE-338). Read only where
 * the element's inputs and outputs are both settled. One way: every place the program names holds a record type, a
 * type it reads is among the element's inputs or outputs, and a type it writes is among its outputs. The other way,
 * once the program has no hole left: every stored output kept in the box is written by a task or carried, and every
 * input is read. Pure.
 */
export const contractProblems = (p: Program, e: Element | undefined, typeOf: (place: string) => string | null): string[] => {
  const outs = e ? settled(e.outputs) : undefined, ins = e ? settled(e.inputs) : undefined;
  if (!outs || !ins) return [];
  const problems: string[] = [];
  const places = placesOf(p);
  const typed = (list: readonly string[]): string[] => list.flatMap((place) => {
    const type = typeOf(place);
    if (type === null) problems.push(`${p.id}: names the place ${place}, where the route table lists no record type`);
    return type === null ? [] : [type];
  });
  const read = new Set(typed(places.reads)), written = new Set(typed(places.writes));
  // A carried write is a route written out, or the record type's handle once programs name types by import.
  const carried = new Set(places.carried.flatMap((w) => typeof w === "string" ? typed([w]) : typeof w === "object" && w !== null && "id" in w && typeof w.id === "string" ? [w.id] : []));
  const inIds = new Set(ins.map((i) => i.record.id)), outIds = new Set(outs.map((o) => o.record.id));
  for (const t of read) if (!inIds.has(t) && !outIds.has(t)) problems.push(`${p.id}: reads ${t}, which its element's inputs and outputs do not name (B2)`);
  for (const t of written) if (!outIds.has(t)) problems.push(`${p.id}: writes ${t}, which its element's outputs do not name (B2)`);
  if (holesOf(p).length > 0) return problems;
  for (const o of outs) if (o.type === "stored" && o.place === "inside" && !written.has(o.record.id) && !carried.has(o.record.id)) problems.push(`${p.id}: its element declares the stored output ${o.record.id}, and no task writes it`);
  for (const i of ins) if (!read.has(i.record.id)) problems.push(`${p.id}: its element declares the input ${i.record.id}, and nothing in the program reads it (EE-338)`);
  return problems;
};

type TypeOf = (place: string) => string | null;

/**
 * The keys of a record type a program's tasks own (`owns`), or null when it writes the whole record: by a task that names
 * no keys, by a sources task, which writes back what it read, or carried. Pure.
 */
const keysOf = (p: Program, type: string, typed: (places: readonly string[]) => string[], carried: ReadonlySet<string>): readonly string[] | null => {
  const keys: string[] = [];
  for (const t of Object.values(p.activities).flatMap((a) => Object.values(a.tasks))) {
    const writes = t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" ? [t.writes] : t.kind === "sources" ? t.of : [];
    if (!typed(writes).includes(type)) continue;
    if ((t.kind !== "generate" && t.kind !== "label") || !t.owns) return null;
    keys.push(...t.owns);
  }
  return carried.has(type) ? null : keys;
};

/**
 * Every program as the controls over what one action sets off read it (../engine/action-controls.ts): the record types it
 * writes (by a task or carried), reads and listens for, whether a person or only a clock breaks a chain at it, the
 * programs it requires, and the keys it owns. `typeOf` names the record type at a place. Pure.
 */
export const asWritten = (programs: readonly Program[], typeOf: TypeOf = (place) => place): AsWritten => new Map(programs.map((p) => {
  const { reads, writes, carried } = placesOf(p);
  const typed = (places: readonly string[]): string[] => places.flatMap((place) => typeOf(place) ?? []);
  const carries = new Set(carried.flatMap((w) => isRecordRef(w) ? [w.id] : [])), written = new Set([...typed(writes), ...carries]);
  return [p.id, {
    writes: written,
    reads: new Set(typed(reads)),
    listens: new Set((p.triggers ?? []).flatMap((t) => t.kind === "record-state" ? [t.type.id] : [])),
    person: Object.values(p.activities).some((a) => Object.values(a.tasks).some((t) => stepsOf(t).some((s) => s.by === "person"))),
    clocked: Boolean(p.triggers?.length && p.triggers.every((t) => t.kind === "schedule")),
    after: new Set<string>(p.requires?.meetings ?? []),
    keys: new Map([...written].map((type) => [type, keysOf(p, type, typed, carries)])),
  }];
}));

/**
 * The trigger cycles among programs (B15 8.3, model TriggerCycle.tla): an edge runs from a program that writes a record
 * type to each other program with a record-state trigger on that type. A program with a person step starts nothing
 * before a person acts, so no edge leaves it, and a schedule trigger is no edge, so a loop through either is broken. A
 * program's own writes do not start it again, so a program that listens for what it writes is no cycle. Each cycle is
 * the program ids around it in order, starting from the lowest id, sorted. `typeOf` names the record type at a place. Pure.
 */
export const triggerCycles = (programs: readonly Program[], typeOf: TypeOf = (place) => place): string[][] => {
  const starts = new Map<string, Set<string>>(programs.map((p) => [p.id, new Set<string>()]));
  for (const e of startEdges(asWritten(programs, typeOf))) if (e.cause === "record-state") starts.get(e.from)!.add(e.to);
  return cyclesOf(programs.map((p) => p.id), starts);
};

/** The first way round of a closed walk that passes no program twice, from its lowest program id. */
const simpleOf = (walk: readonly CauseEdge[]): CauseEdge[] => {
  const end = walk.findIndex((e, i) => walk.slice(0, i + 1).some((f) => f.from === e.to));
  const loop = walk.slice(walk.findIndex((e) => e.from === walk[end]!.to), end + 1);
  const low = loop.reduce((at, e, i) => (e.from < loop[at]!.from ? i : at), 0);
  return [...loop.slice(low), ...loop.slice(0, low)];
};

/**
 * The loops over the three causes together (condition AE-1, model ActionEffects.tla): the union of the record-state,
 * request and stale edges (`startEdges`) has no way back to a program already on the path. A program with a person step
 * sends no edge, and a program that starts only on a schedule gets none, so a loop through either is broken. One read
 * seen both ways is no loop, and the write that answers a request makes no program stale on the record that was missing
 * (`follows` in ../engine/action-controls.ts). `cyclesOf` runs over the edges, an edge followed by each edge that may
 * follow it, so a loop keeps the kind of every edge on it: one per group of edges that lead back to each other, from its
 * lowest program id. Pure.
 */
export const unionCycles = (programs: readonly Program[], typeOf: TypeOf = (place) => place): CauseEdge[][] => {
  const edges = new Map(startEdges(asWritten(programs, typeOf)).map((e) => [`${e.from} ${e.cause} ${e.to} ${e.record}`, e]));
  const next = new Map([...edges].map(([key, e]) => [key, new Set([...edges].flatMap(([k, f]) => follows(e, f) ? [k] : []))]));
  return cyclesOf([...edges.keys()], next).map((keys) => simpleOf(keys.map((k) => edges.get(k)!)));
};

/** Each loop of `unionCycles` as the line the check fails with: the programs around it, each edge with its kind and record type. Pure. */
export const unionProblems = (programs: readonly Program[], typeOf: TypeOf = (place) => place): string[] =>
  unionCycles(programs, typeOf).map((c) => `loop across causes ${c.map((e) => `${e.from} -(${e.cause}, ${e.record})-> `).join("")}${c[0]!.from}: each program starts the next, with no schedule or person step between (B15 AE-1)`);

/** Every rule, pure, so a test can break each one on a copy. `typeOf` names the record type at a place; left out, a place stands for itself. */
export const programProblems = (programs: readonly Program[], elements: readonly Element[], steps: readonly CodeStep[], baseline: Baseline, typeOf: (place: string) => string | null = (place) => place): string[] => {
  const problems: string[] = [];
  const byId = new Map(elements.map((e) => [e.id, e]));
  const kids = (id: string) => elements.filter((e) => e.parent === id).map((e) => e.id);
  const seen = new Set<string>();
  for (const p of programs) {
    if (seen.has(p.id)) problems.push(`${p.id}: two programs`);
    seen.add(p.id);
    if (byId.get(p.id)?.level !== 3) problems.push(`${p.id}: a program for an element that is not a level 3 process`);
    const acts = Object.keys(p.activities);
    for (const a of acts) if (!kids(p.id).includes(a) && !numbered(p.id, a)) problems.push(`${p.id}: activity ${a} is neither a level 4 child nor numbered ${p.id}.N<k>`);
    for (const k of kids(p.id)) if (!acts.includes(k)) problems.push(`${p.id}: its level 4 child ${k} has no activity`);
    for (const [a, act] of Object.entries(p.activities)) {
      for (const t of Object.keys(act.tasks)) if (!kids(a).includes(t) && !numbered(a, t)) problems.push(`${a}: task ${t} is neither a level 5 child nor numbered ${a}.N<k>`);
    }
    problems.push(...contractProblems(p, byId.get(p.id), typeOf));
  }
  for (const e of elements) if (e.level === 3 && !seen.has(e.id)) problems.push(`${e.id}: a level 3 process with no program; run node packages/naive/importers/generate-programs.ts`);
  const uses = new Map<string, number>();
  for (const p of programs) for (const c of attachedOf(p)) uses.set(keyOf(c), (uses.get(keyOf(c)) ?? 0) + 1);
  const waiting = new Set(baseline.waiting.map((w) => w.key));
  for (const c of steps) {
    const k = keyOf(c), n = uses.get(k) ?? 0;
    if (n > 1) problems.push(`${k}: attached ${n} times; a code step serves one program`);
    if (n === 0 && !waiting.has(k)) problems.push(`${k}: attached to no program and not listed as waiting in ${BASELINE}`);
    if (n > 0 && waiting.has(k)) problems.push(`${k}: attached now, so remove it from waiting in ${BASELINE}`);
  }
  for (const k of waiting) if (!steps.some((c) => keyOf(c) === k)) problems.push(`${k}: listed as waiting in ${BASELINE} but no such code step exists`);
  for (const [f, n] of Object.entries(holeCounts(programs))) {
    const cap = baseline.holes[f];
    if (cap === undefined || n > cap) problems.push(`function ${f}: ${n} program holes, more than the baseline ${cap ?? 0} in ${BASELINE}`);
  }
  return problems;
};

const check = Effect.fnUntraced(function* (fix: boolean): Effect.fn.Return<void, CannotRun, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const load = <T>(what: string, f: () => Promise<T>) => Effect.tryPromise({ try: f, catch: (e) => new CannotRun({ message: `${what}: ${String(e)}` }) });
  const { pcfElements } = yield* load("pcf-elements.ts", () => import("../functions/metamodel/pcf-elements.ts"));
  const { ALL_CODE_STEPS } = yield* load("code-steps", () => import("../functions/code-steps.ts"));
  const { allPrograms } = yield* load("programs", () => import("../functions/programs.ts"));
  const path = join(ROOT, BASELINE);
  const read = fs.readText(path).pipe(
    Effect.flatMap((t) => Effect.try({ try: () => JSON.parse(t) as Baseline, catch: () => new CannotRun({ message: `${BASELINE}: not JSON` }) })),
    Effect.mapError((e) => e instanceof CannotRun ? e : new CannotRun({ message: `${BASELINE}: ${String(e)}` })),
  );
  let baseline = yield* read;
  if (fix) {
    const now = holeCounts(allPrograms);
    baseline = { ...baseline, holes: Object.fromEntries(Object.entries(baseline.holes).map(([f, cap]) => [f, Math.min(cap, now[f] ?? 0)])) };
    yield* fs.writeText(path, `${JSON.stringify(baseline, null, 2)}\n`).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
  }
  const { routes } = yield* load("routes", () => import("../records/routes/routes.ts"));
  const table: readonly RouteRow[] = routes();
  const typeOf = (place: string) => typeOfPlace(table, place);
  const cycles = triggerCycles(allPrograms, typeOf).map((c) => `trigger cycle ${[...c, c[0]].join(" starts ")}: each writes a record type the next has a record-state trigger on, with no schedule or person step between (B15 8.3)`);
  const written = asWritten(allPrograms, typeOf), setting = yield* readFanOut().pipe(Effect.mapError((e) => new CannotRun({ message: describe(e) })));
  const problems = [...programProblems(allPrograms, pcfElements, ALL_CODE_STEPS, baseline, typeOf), ...allPrograms.flatMap(programEngineProblems).map((p) => `${p.at}: ${p.rule}: ${p.detail}`), ...cycles, ...unionProblems(allPrograms, typeOf), ...controlProblems(written, setting)];
  if (problems.length > 0) {
    for (const p of problems.slice(0, 50)) yield* out(`FAIL  ${p}`);
    return yield* new CannotRun({ message: `${problems.length} program problems` });
  }
  const holes = Object.values(holeCounts(allPrograms)).reduce((a, b) => a + b, 0);
  const attached = ALL_CODE_STEPS.length - baseline.waiting.length;
  const started = fanOut(written), most = Math.max(...everyAction(written).map((a) => started(a).length));
  yield* out(`pass  ${allPrograms.length} programs, one per level 3 process, every step's engine allowed for its operation, no trigger cycle, no loop across the three causes, no action starts more than ${most} runs against a cap of ${setting.cap}, no unordered writers; ${attached} of ${ALL_CODE_STEPS.length} code steps attached once, ${baseline.waiting.length} waiting; ${holes} holes, none past the baseline`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--fix")));
}
