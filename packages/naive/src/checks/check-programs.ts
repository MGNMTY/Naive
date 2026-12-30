// Checks the programs (B15, EE-340, plan row B4): every level 3 process has exactly one program and nothing else
// does; a program's activities are its level 4 children or numbered <process>.N<k>, and its tasks their level 5
// children or <activity>.N<k>; every hand-written code step (packages/naive/src/functions/code-steps.ts) is attached to
// exactly one program, unless packages/naive/src/checks/programs.json lists it as waiting; and per function the holes
// of the programs do not grow past that file's baseline, which only shrinks. A task that writes a record names its act
// (engine/program/acts.ts), so the runner holds it to the fields it owns, unless
// packages/naive/src/checks/bare-tasks.json lists it. Where a process's inputs and outputs are
// settled, the program and the element must agree both ways (`contractProblems`): what a task reads or writes is among
// the element's inputs and outputs, and a program with no hole left writes every stored output and reads every input.
// An activity that can start has an exit check, or a person would be asked about work nobody wrote.
// Every step a task expands to keeps the levels view's operation-to-engine table (B1, functions/metamodel/level-limits.ts).
// In a program that runs once for each record of a type, a subject's run writes only record types that can name the subject,
// the intake asks no person, no other activity waits on it, and an activity split between the two has a check on what the
// intake leaves (`subjectProblems`, B15 PS-4, PS-5 and PS-11).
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
import { controlProblems, everyAction, follows, newRuns, readFanOut, startEdges, type AsWritten, type WriteStep } from "../engine/action-controls.ts";
import { namedApart, overlap, type CauseEdge } from "../engine/action-effects.ts";
import type { CodeStep } from "../engine/program/code.ts";
import type { Act } from "../engine/program/acts.ts";
import { completerOf, leavesOf } from "../engine/program/ask-first.ts";
import { readsWhole } from "../engine/program/facts.ts";
import { isVentureView } from "../engine/venture-views.ts";
import { holesOf, stepsOf, unchecked, unwritten, writesOfTask, type Check, type Guard, type Program } from "../engine/program/program.ts";
import { partsOf, type Part } from "../engine/program/intake.ts";
import { canName } from "../engine/program/subject.ts";
import { isRecordRef, type RecordHandle } from "../records/record-type.ts";
import { cyclesOf } from "./check-requirements.ts";
import { programEngineProblems } from "../functions/metamodel/level-limits.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const BASELINE = "packages/naive/src/checks/programs.json";
/** The tasks that write with no act today, by id. It only shrinks. */
export const BARE = "packages/naive/src/checks/bare-tasks.json";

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

/**
 * The written tasks that write a record and name no act, by id. The runner holds an act to its record type and its
 * fields, so a task without one may change anything. Pure.
 */
export const bareTasks = (programs: readonly Program[]): readonly string[] =>
  programs.flatMap((p) => Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) =>
    (t.kind === "sources" && !t.acts) || ((t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person") && !t.act) ? [id] : []))).toSorted();

/** What is wrong with the tasks that name no act, against the ones listed today. Pure. */
export const actProblems = (programs: readonly Program[], listed: readonly string[]): string[] => {
  const bare = bareTasks(programs);
  return [
    ...bare.filter((id) => !listed.includes(id)).map((id) => `${id}: writes a record and names no act, so nothing holds it to the fields it owns; give it create or modify (packages/naive/src/engine/program/acts.ts)`),
    ...listed.filter((id) => !bare.includes(id)).map((id) => `${id}: names its act now, or is gone, so remove it from ${BARE} (run this check with --fix)`),
  ];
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
  routes.find((r) => r.kind === "record" && r.record !== undefined && readsWhole(r) && (r.route === place || r.route === place.replace(/\/\[id\]$/, "")))?.record ?? null;

/** The places a program reads and the places it writes, each once, in order. Pure. */
export const placesOf = (p: Program): { readonly reads: readonly string[], readonly writes: readonly string[], readonly carried: readonly unknown[] } => {
  const acts = Object.values(p.activities), tasks = acts.flatMap((a) => Object.values(a.tasks));
  return {
    reads: [...new Set([
      ...(p.inputs ?? []).map((i) => i.type),
      ...acts.flatMap((a) => [...a.entry.reads, ...a.exit.reads]),
      ...tasks.flatMap((t) => t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" || t.kind === "send" || t.kind === "repository" ? t.reads : t.kind === "judge" ? [t.judges] : t.kind === "sources" ? t.of : []),
    ])],
    writes: [...new Set(tasks.flatMap(writesOfTask))],
    carried: p.writes ?? [],
  };
};

/**
 * The places programs read that the runner finds nothing at: one no record route lists, a view the runner has no reader
 * for (`isVentureView`, the rule ../engine/program/records.ts reads by), and a type kept as something other than one JSON
 * file for each record. Without this a program passes every other check and then sees no record when it runs. Pure.
 */
export const readProblems = (programs: readonly Program[], routes: readonly (RouteRow & { readonly files?: readonly string[] })[]): string[] => programs.flatMap((p) => placesOf(p).reads.flatMap((place) => {
  const r = routes.find((x) => x.kind === "record" && x.route === place), files = r?.files ?? [];
  const readable = r?.view_of ? r.record !== undefined && isVentureView(r.record) : files.length > 0 && files.every((f) => f.endsWith(".json"));
  return readable ? [] : [`${p.id}: reads ${place}, where the runner finds no record`];
}));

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
 * What a program that runs once for each record of a type must keep (B15, "One run per subject"). PS-4: every record type
 * a subject's run judges, writes or sends has a declared way to name the subject, or the runner refuses the write each time. PS-5: the
 * intake runs for the business, so it asks no person, and no activity waits on it with `met`, because what an activity
 * met is known inside its own run only. PS-11: where the intake runs the first tasks of an activity and each subject's own
 * run the rest (../engine/program/intake.ts), the last of those first tasks has a check of its own, because the activity's
 * exit check is read in the subject's run. `typeOf` names the record type at a place. Pure, apart from the data model.
 */
export const subjectProblems = (p: Program, typeOf: TypeOf): string[] => {
  const subject = p.subject;
  if (!subject) return [];
  const intake = partsOf(p, "intake"), own = partsOf(p, "subject");
  const tasksOf = (parts: readonly Part[]) => parts.flatMap(({ id, tasks }) => tasks.map((t) => [t, p.activities[id]!.tasks[t]!] as const));
  /** The activities of a run that wait for one that run never finishes, so they never open. */
  const stuck = (parts: readonly Part[]) => parts.filter(({ id }) => p.activities[id]!.entry.needs?.some((n) => !parts.some((x) => x.id === n && x.finishes))).map((x) => x.id);
  const last = intake.filter((x) => !x.finishes).map(({ id, tasks }) => { const tid = tasks.at(-1)!; return { tid, t: p.activities[id]!.tasks[tid]! }; });
  return [
    ...(own.length ? [] : [`${p.id}: every activity makes a ${subject.id}, so no run is left for one (B15 PS-5)`]),
    ...tasksOf(own).flatMap(([id, t]) => (t.kind === "sources" ? t.of : t.kind === "judge" ? [t.judges] : t.kind === "send" ? [t.sends] : writesOfTask(t))
      .flatMap((place) => typeOf(place) ?? []).filter((type) => !canName(subject, type))
      .map((type) => `${id}: works on ${type}, which has no declared reference to ${subject.id}, so no run can tell whose it is (B15 PS-4)`)),
    ...tasksOf(intake).filter(([, t]) => stepsOf(t).some((s) => s.by === "person"))
      .map(([id]) => `${id}: asks a person inside the intake, so every new ${subject.id} would wait on the answer (B15 PS-5)`),
    ...stuck(own).map((a) => `${a}: waits for an activity of the intake to be met, which a ${subject.id}'s run never sees; wait for the record instead (B15 PS-5)`),
    ...stuck(intake).map((a) => `${a}: waits for an activity that each ${subject.id}'s own run finishes, so the intake never sees it met (B15 PS-11)`),
    ...last.filter(({ t }) => !("check" in t && t.check)).map(({ tid }) => `${tid}: is the last task of its activity the intake runs and has no check of its own, so nobody notices a ${subject.id} that was never made (B15 PS-11)`),
    ...(last.length && !p.triggers?.some((t) => t.kind === "record-state") ? [`${p.id}: listens for no record's state, so neither a ${subject.id} the intake made nor one that ended starts anything before the clock does (B15 PS-12)`] : []),
  ];
};

/** What is wrong with the fields a program leaves to a person (EE-582): a later person task of the same activity must create the same record type and ask for each of them, or the record is never written. */
export const leavingProblems = (p: Program): string[] => Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => {
  const leaves = leavesOf(t);
  if (leaves === null) return [];
  if (!("act" in t) || t.act?.act !== "create") return [`${id}: leaves fields to a person and creates no record, so there is nothing for them to complete (EE-582)`];
  const by = completerOf(a, id), named = leaves.length ? `leaves ${leaves.join(" and ")} of ${t.act.record.id} to a person` : `leaves ${t.act.record.id} to a person's yes`;
  if (!by) return [`${id}: ${named}, and no person task after it in the activity creates a ${t.act.record.id}, so it is never written (EE-582)`];
  const asked = [...by.task.fill ?? [], ...by.task.mayFill ?? []], short = leaves.filter((k) => !asked.includes(k));
  return short.length ? [`${by.id}: does not ask for ${short.join(" and ")}, which ${id} leaves to it, so the record is never complete (EE-582)`] : [];
}));

/**
 * The keys of a record type a program's tasks own (`owns`), or null when it writes the whole record: by a task that names
 * no keys, by a sources task, which writes back what it read, or carried. Pure.
 */
const keysOf = (p: Program, type: string, typed: (places: readonly string[]) => string[], carried: ReadonlySet<string>): readonly string[] | null => {
  const keys: string[] = [];
  for (const t of Object.values(p.activities).flatMap((a) => Object.values(a.tasks))) {
    const writes = t.kind === "sources" ? t.of : writesOfTask(t);
    if (!typed(writes).includes(type)) continue;
    if ((t.kind !== "generate" && t.kind !== "label") || !t.owns) return null;
    keys.push(...t.owns);
  }
  return carried.has(type) ? null : keys;
};

/**
 * The act of every write of a record type by a program's tasks, or null for a write that carries none, and whether it is
 * a person's answer about that record. A person's yes may write records of other types (`puts`), and each of those has an
 * act of its own. Pure.
 */
const actsOn = (p: Program, type: string, typed: (places: readonly string[]) => string[]): readonly { readonly act: Act | null; readonly answer: boolean }[] => {
  const by = (act: Act | null | undefined, answer = false) => ({ act: act ?? null, answer });
  return Object.values(p.activities).flatMap((a) => Object.values(a.tasks)).flatMap((t) => {
    if (t.kind === "sources") return typed(t.of).includes(type) ? [by(null)] : [];
    if (!typed(writesOfTask(t)).includes(type)) return [];
    if (t.kind !== "person") return [by("act" in t ? t.act : null)];
    return [...(typed([t.writes]).includes(type) ? [by(t.act, true)] : []), ...(t.puts ?? []).flatMap((x) => typed([x.act.place]).includes(type) ? [by(x.act)] : [])];
  });
};

/**
 * Whether a program only ever makes new records of a type: every write of it carries a create act
 * (../engine/program/acts.ts), which leaves a record that is there already as it stands. Pure.
 */
const onlyCreates = (p: Program, type: string, typed: (places: readonly string[]) => string[], carried: ReadonlySet<string>): boolean =>
  !carried.has(type) && actsOn(p, type, typed).every(({ act }) => act?.act === "create");

/**
 * The fields of a type a program's modify acts change, of any record and of only those it raised, and the ones of them that
 * only a person's answer changes, or null when one of its writes carries no act. What a yes writes beside its own record
 * (`puts`) is not shown to the person as it stands, so it is no answer to it. Pure.
 */
const changesOf = (p: Program, type: string, typed: (places: readonly string[]) => string[], carried: ReadonlySet<string>): { readonly any: readonly string[]; readonly raised: readonly string[]; readonly asked: readonly string[] } | null => {
  const any: string[] = [], raised: string[] = [];
  const others: string[] = [];
  for (const { act, answer } of actsOn(p, type, typed)) {
    if (!act) return null;
    if (act.act !== "modify") continue;
    (act.raisedHere ? raised : any).push(...act.owns);
    if (!answer) others.push(...act.owns);
  }
  return carried.has(type) ? null : { any, raised, asked: [...any, ...raised].filter((k) => !others.some((l) => overlap(k, l))) };
};
/** What each modify act of a program changes of a type, one by one: its fields, how its records are named, in which states it writes, whether it changes only what its process raised, and whether only a person's answer writes it. Pure. */
const stepsOn = (p: Program, type: string, typed: (places: readonly string[]) => string[]): readonly WriteStep[] => actsOn(p, type, typed).flatMap(({ act, answer }) => act?.act !== "modify" ? []
  : [{ owns: act.owns, raised: act.raisedHere === true, asked: answer, ...(act.ids ? { ids: act.ids } : {}), ...(act.notIds ? { notIds: act.notIds } : {}), ...(act.while ? { while: act.while } : {}) }]);
/** How the ids of a program's records of a type begin, or null when a write of it does not say (an act's `ids`). Pure. */
const idsOf = (p: Program, type: string, typed: (places: readonly string[]) => string[], carried: ReadonlySet<string>): readonly string[] | null => {
  const ids = actsOn(p, type, typed).map(({ act }) => act?.ids ?? null);
  return carried.has(type) || ids.includes(null) ? null : ids.flatMap((id) => id ?? []);
};

/**
 * The places a program works from, so that another program's record there gives it something new to do. Two reads are left
 * out, because they see only what the program wrote itself: a task, a guard or a check that reads back its own process's
 * records (`own` and `ownRaised` in ../engine/program/acts.ts, which `ofOwn` and the runner hold it to), and an exit check that looks whether the records its own
 * activity's tasks write stand. Pure.
 */
const worksFrom = (p: Program): readonly string[] => {
  // A guard that names another process as its own is counted in full, because what it sees is not this program's.
  const others = (g: Guard | Check): readonly string[] => (g.ownOf?.process === p.id ? g.reads.filter((place) => !g.ownOf?.places.has(place)) : g.reads);
  const activities = Object.fromEntries(Object.entries(p.activities).map(([id, a]) => {
    const written = new Set(Object.values(a.tasks).flatMap(writesOfTask));
    return [id, {
      ...a, entry: { ...a.entry, reads: others(a.entry) }, exit: { ...a.exit, reads: others(a.exit).filter((place) => !written.has(place)) },
      tasks: Object.fromEntries(Object.entries(a.tasks).map(([tid, t]) => [tid, (t.kind === "compute" || t.kind === "generate") && t.ownOf ? { ...t, reads: t.reads.filter((place) => !t.ownOf?.has(place)) } : t])),
    }];
  }));
  return placesOf({ ...p, activities }).reads;
};

/**
 * For each program and a record it has to have: the one other program that can write the first of that type, or none when
 * several can. A program that has to have one itself never writes the first. Pure.
 */
const firstMakers = (programs: readonly Program[], typeOf: TypeOf): ((p: Program, r: RecordHandle) => string | undefined) => {
  const makes = new Map<string, string[]>(), standsOn = new Map(programs.map((p) => [p.id, new Set((p.requires?.records ?? []).map((r) => r.id))]));
  for (const p of programs) {
    const { writes, carried } = placesOf(p);
    for (const type of new Set([...writes.flatMap((place) => typeOf(place) ?? []), ...carried.flatMap((w) => isRecordRef(w) ? [w.id] : [])])) makes.set(type, [...(makes.get(type) ?? []), p.id]);
  }
  return (p, r) => {
    const first = (makes.get(r.id) ?? []).filter((id) => id !== p.id && !standsOn.get(id)?.has(r.id));
    return first.length === 1 ? first[0] : undefined;
  };
};

/**
 * Every program as the controls over what one action sets off read it (../engine/action-controls.ts): the record types it
 * writes (by a task or carried), reads and listens for, whether a person or only a clock breaks a chain at it, the
 * programs it requires, by name or because only they can write the first of a record it has to have, the keys it owns, how its records are named, and the record types it only ever creates. `typeOf` names the record type at a place. Pure.
 */
export const asWritten = (programs: readonly Program[], typeOf: TypeOf = (place) => place, firstMaker = firstMakers(programs, typeOf)): AsWritten => new Map(programs.map((p) => {
  const { writes, carried } = placesOf(p), reads = worksFrom(p);
  const typed = (places: readonly string[]): string[] => places.flatMap((place) => typeOf(place) ?? []);
  const carries = new Set(carried.flatMap((w) => isRecordRef(w) ? [w.id] : []));
  // A step that reads the pages a record cites writes the record back, though the lock on a route does not count it.
  const checked = Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) => t.kind === "sources" ? t.of : []));
  const tasked = new Set(typed([...writes, ...checked])), written = new Set([...tasked, ...carries]), planned = new Set([...carries].filter((type) => !tasked.has(type)));
  const waits = (p.triggers ?? []).flatMap((t) => t.kind === "record-state" ? [t] : []);
  return [p.id, {
    writes: written,
    planned,
    reads: new Set(typed(reads)),
    listens: new Set(waits.map((t) => t.type.id)),
    waits: new Map(waits.map((t) => [t.type.id, waits.filter((u) => u.type.id === t.type.id)])),
    waitsForIds: new Map(waits.filter((t) => waits.every((u) => u.type.id !== t.type.id || u.ids)).map((t) => [t.type.id, waits.flatMap((u) => u.type.id === t.type.id ? u.ids ?? [] : [])])),
    wakes: new Map(waits.filter((t) => waits.every((u) => u.type.id !== t.type.id || u.fields)).map((t) => [t.type.id, waits.flatMap((u) => u.type.id === t.type.id ? u.fields ?? [] : [])])),
    sets: new Map([...written].flatMap((type) => { const c = planned.has(type) ? { any: [], raised: [], asked: [] } : changesOf(p, type, typed, carries); return c ? [[type, [...c.any, ...c.raised]] as const] : []; })),
    person: Object.values(p.activities).some((a) => Object.values(a.tasks).some((t) => stepsOf(t).some((s) => s.by === "person"))),
    clocked: Boolean(p.triggers?.length && p.triggers.every((t) => t.kind === "schedule")),
    after: new Set<string>([...(p.requires?.meetings ?? []), ...(p.requires?.records ?? []).flatMap((r) => firstMaker(p, r) ?? [])]),
    keys: new Map([...written].map((type) => [type, keysOf(p, type, typed, carries)])),
    ids: new Map([...written].flatMap((type) => { const ids = idsOf(p, type, typed, carries); return ids ? [[type, ids] as const] : []; })),
    creates: new Set([...written].filter((type) => onlyCreates(p, type, typed, carries))),
    changes: new Map([...written].flatMap((type) => { const c = changesOf(p, type, typed, carries); return c ? [[type, { ...c, steps: stepsOn(p, type, typed) }] as const] : []; })),
  }];
}));

/**
 * Every type of which changes are asked for after the hand-over and that not exactly one process closes the requests of
 * (EE-654): nobody would answer them, or two would. Each side may name its records by how their ids begin, and then two
 * processes may each close for their own. A process that closes them names the step that did the work, and that step has
 * to read the requests and change the record itself, because the runner tells by the record what it got no answer about. Pure.
 */
export const unclosedChanges = (programs: readonly Program[], typeOf: TypeOf = () => null): string[] => {
  type Side = { readonly by: string; readonly type: string; readonly ids: readonly string[] };
  const asks: Side[] = [], closes: Side[] = [], problems: string[] = [];
  for (const p of programs) for (const a of Object.values(p.activities)) for (const [tid, t] of Object.entries(a.tasks)) {
    const act = "act" in t ? t.act : undefined;
    if (act?.act === "create" && act.asksChangeOf) asks.push({ by: p.id, type: act.asksChangeOf, ids: act.ids ?? [""] });
    if (act?.act !== "modify" || !act.closes) continue;
    closes.push({ by: p.id, type: act.closes, ids: act.ids ?? [""] });
    if (t.kind !== "compute" || t.after === undefined) continue;
    const work = Object.values(p.activities).flatMap((x) => Object.entries(x.tasks)).find(([id]) => id === t.after)?.[1];
    if (!work || !("reads" in work) || !work.reads.includes(act.place)) problems.push(`${tid} closes them after ${t.after}, which reads no request, so none would ever be closed`);
    const changes = work && "writes" in work ? typeOf(work.writes) : null;
    if (changes !== null && changes !== act.closes) problems.push(`${tid} closes them after ${t.after}, which changes a ${changes} and no ${act.closes}, so nothing shows that it looked at the record`);
  }
  /** Whether both speak of some one record, and the name of the records, as the names of the requests about them begin. */
  const meet = (x: Side, y: Side): boolean => x.type === y.type && !namedApart(x.ids, y.ids);
  const which = (s: Side): string => { const named = s.ids.flatMap((id) => id.split(`--${s.type}--`)[1] || []); return `${s.type}${named.length ? ` whose id begins with ${named.join(" or ")}` : ""}`; };
  for (const x of asks) if (!x.ids.every((id) => closes.some((c) => c.type === x.type && c.ids.some((k) => id.startsWith(k))))) problems.push(`${x.by} asks for changes to a ${which(x)} after it was handed on, and no process closes those requests: a later process does (closesChanges), or the owner is asked (ownerLooks)`);
  for (const [n, x] of closes.entries()) {
    if (!asks.some((a) => meet(a, x))) problems.push(`${x.by} closes requests for changes to a ${which(x)}, and no process asks for one`);
    for (const y of closes.slice(n + 1)) if (x.by !== y.by && meet(x, y)) problems.push(`${[x.by, y.by].toSorted().join(" and ")} both close requests for changes to a ${which(x)}, and only one process takes a record over`);
  }
  return [...new Set(problems)];
};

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

/** The records a program reads back as its own by how their ids begin (`own` in ../engine/program/acts.ts), each with those beginnings. */
const ownNames = (p: Program): readonly { readonly place: string; readonly ids: readonly string[] }[] => Object.values(p.activities).flatMap((a) =>
  [a.entry.ownOf?.places, a.exit.ownOf?.places, ...Object.values(a.tasks).map((t) => (t.kind === "compute" || t.kind === "generate" ? t.ownOf : undefined))].flatMap((places) => [...(places ?? [])].flatMap(([place, o]) => ("ids" in o ? [{ place, ids: o.ids }] : []))));

/**
 * The reads of a program's own records that another program's records would come in with: the way their ids begin is the
 * start of the other's, or the other's is the start of theirs. Such a read is left out of what starts the program
 * again, so it has to see nobody else's. A program that says of no record how it is named is not found here. Pure.
 */
export const ownNameProblems = (programs: readonly Program[], typeOf: TypeOf = (place) => place): string[] => {
  const written = asWritten(programs, typeOf);
  return [...new Set(programs.flatMap((p) => ownNames(p).flatMap(({ place, ids }) => { const type = typeOf(place) ?? place; return [...written].flatMap(([id, w]) =>
    id === p.id ? [] : (w.ids?.get(type) ?? []).flatMap((theirs) => ids.filter((mine) => theirs.startsWith(mine) || mine.startsWith(theirs)).map((mine) =>
      `${p.id}: reads back each ${type} whose id begins with ${mine} as its own, and ${id} names its own ${theirs}; give one of them a beginning that is not the start of the other`))); })))];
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
      if (act.entry !== unwritten && act.exit === unchecked) problems.push(`${a}: it can start and nothing says when it is done, so a person would be asked about work nobody wrote. Keep its entry unwritten until its exit check is there`);
      for (const t of Object.keys(act.tasks)) if (!kids(a).includes(t) && !numbered(a, t)) problems.push(`${a}: task ${t} is neither a level 5 child nor numbered ${a}.N<k>`);
    }
    problems.push(...contractProblems(p, byId.get(p.id), typeOf), ...subjectProblems(p, typeOf), ...leavingProblems(p));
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

const check = Effect.fnUntraced(function* (fix: boolean): Effect.fn.Return<void, CannotRun, "kernel/Files"> {
  const fs = yield* VentureFs;
  const load = <T>(what: string, f: () => Promise<T>) => Effect.tryPromise({ try: f, catch: (e) => new CannotRun({ message: `${what}: ${String(e)}` }) });
  const { pcfElements } = yield* load("pcf-elements.ts", () => import("../functions/metamodel/pcf-elements.ts"));
  const { ALL_CODE_STEPS } = yield* load("code-steps", () => import("../functions/code-steps.ts"));
  const { allPrograms } = yield* load("programs", () => import("../functions/programs.ts"));
  const path = join(ROOT, BASELINE), barePath = join(ROOT, BARE);
  const read = <T>(file: string) => fs.readText(join(ROOT, file)).pipe(
    Effect.flatMap((t) => Effect.try({ try: () => JSON.parse(t) as T, catch: () => new CannotRun({ message: `${file}: not JSON` }) })),
    Effect.mapError((e) => e instanceof CannotRun ? e : new CannotRun({ message: `${file}: ${String(e)}` })),
  );
  let baseline = yield* read<Baseline>(BASELINE), bare = yield* read<{ readonly says: string; readonly tasks: readonly string[] }>(BARE);
  if (fix) {
    const now = holeCounts(allPrograms);
    baseline = { ...baseline, holes: Object.fromEntries(Object.entries(baseline.holes).map(([f, cap]) => [f, Math.min(cap, now[f] ?? 0)])) };
    const still = bareTasks(allPrograms);
    bare = { ...bare, tasks: bare.tasks.filter((id) => still.includes(id)) };
    for (const [file, value] of [[path, baseline], [barePath, bare]] as const) yield* fs.writeText(file, `${JSON.stringify(value, null, 2)}\n`).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
  }
  const { routes } = yield* load("routes", () => import("../records/routes/routes.ts"));
  const table: readonly RouteRow[] = routes();
  const typeOf = (place: string) => typeOfPlace(table, place);
  const cycles = triggerCycles(allPrograms, typeOf).map((c) => `trigger cycle ${[...c, c[0]].join(" starts ")}: each writes a record type the next has a record-state trigger on, with no schedule or person step between (B15 8.3)`);
  const written = asWritten(allPrograms, typeOf), setting = yield* readFanOut().pipe(Effect.mapError((e) => new CannotRun({ message: describe(e) })));
  const problems = [...programProblems(allPrograms, pcfElements, ALL_CODE_STEPS, baseline, typeOf), ...readProblems(allPrograms, table), ...actProblems(allPrograms, bare.tasks), ...allPrograms.flatMap(programEngineProblems).map((p) => `${p.at}: ${p.rule}: ${p.detail}`), ...cycles, ...unionProblems(allPrograms, typeOf), ...unclosedChanges(allPrograms, typeOf), ...ownNameProblems(allPrograms, typeOf), ...controlProblems(written, setting)];
  if (problems.length > 0) {
    for (const p of problems.slice(0, 50)) yield* out(`FAIL  ${p}`);
    return yield* new CannotRun({ message: `${problems.length} program problems` });
  }
  const holes = Object.values(holeCounts(allPrograms)).reduce((a, b) => a + b, 0);
  const attached = ALL_CODE_STEPS.length - baseline.waiting.length;
  const started = newRuns(written), most = Math.max(...everyAction(written).map((a) => started(a).length));
  yield* out(`pass  ${allPrograms.length} programs, one per level 3 process, every step's engine allowed for its operation, no trigger cycle, no loop across the three causes, no action starts more than ${most} runs against a cap of ${setting.cap}, no unordered writers; ${attached} of ${ALL_CODE_STEPS.length} code steps attached once, ${baseline.waiting.length} waiting; ${holes} holes, none past the baseline; ${bare.tasks.length} tasks still write with no act`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--fix")));
}
