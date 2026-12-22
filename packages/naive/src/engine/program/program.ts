// A level 3 process's program, as B15 writes it (EE-340): the process holds activities, every activity holds tasks,
// and every task holds steps. This file is the metamodel side: the shapes, one constructor per allowed task kind, the
// step grammar each kind expands to, the guards and exit checks an activity is made of, the activity's derived state,
// and the holes a program still has. It is pure: nothing here reads a file or calls a model. The runner is
// ./run.ts, which turns a program into one effect/workflow Workflow.make.
//
//   export const program = process(e1_1_1, {
//     activities: {
//       "1.1.1.1": activity({
//         title: "Identify competitors",
//         entry: has("strategy/problem", "strategy/icp"),
//         exit: every("purpose/competitor", "each competitor names its domain, offering and a dated source", (c) => ...),
//         tasks: {
//           "1.1.1.1.N1": task.worker.generate({ ... }),
//           "1.1.1.1.N2": task.worker.judge({ ... }),
//         },
//       }),
//     },
//   })
//
// An activity performs nothing: it is its definition (the element it stands for), an entry guard and an exit check.
// Tasks perform, each with one performer the kind fixes: a worker (a model writes words or answers one closed
// question), code (a rule settles it) or a person (a decision, a value or a commitment). A kind that would let a
// worker decide has no constructor, so it does not compile. Steps are never written by hand: `stepsOf` derives them
// from the task's kind (B15 section 3), and every step names the node it touches and that node's state before and
// after.
//
// Not built: the fetch and send steps reach no connection yet, because the connection port is not built (B15
// section 7), so the runner fails them with the reason; the judge's verdict is kept in the run's journal and not
// written as a record, because no verdict record type exists.

import type { CodeBody, Test } from "../workflow-module.ts";
import type { CodeStep } from "../element-code/types.ts";
import { draftsLine } from "../record-draft.ts";
import { Refused } from "../../core/effect/errors.ts";
import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";

/** One record as a program reads it: its id and its value. */
export type Rec = { readonly id: string; readonly value: Readonly<Record<string, unknown>> };

/** One record as the runner read it. `draft` says why it reads as missing, when it is in draft (EE-496, DR-10). */
export type ReadRec = Rec & { readonly draft?: string };
/** What a run sees of the records it read: the records that count, and each draft left out, by record type. */
export type Seen = { readonly records: ReadonlyMap<string, readonly Rec[]>; readonly drafts: ReadonlyMap<string, readonly ReadRec[]> };

/**
 * What guards and checks read: the business's date, the records of every type the program names, the activities
 * already met in this run, and the verdicts the run's judge tasks gave, by task and then by record id.
 */
export type Facts = {
  /** The business's date, from the business clock, for a rule that dates what it writes. */
  readonly today: string;
  readonly records: ReadonlyMap<string, readonly Rec[]>;
  readonly met: ReadonlySet<string>;
  readonly verdicts: ReadonlyMap<string, ReadonlyMap<string, string>>;
};

/** An entry guard: pure, over facts, with the sentence it stands for and the record types it reads. */
export type Guard = { readonly says: string; readonly reads: readonly string[]; readonly holds: (_f: Facts) => boolean };
/**
 * What an exit check answers. `lowers`, on a passing verdict, says the activity is met on a weaker footing (none found,
 * an optional input missing), which grades the run lower (B16 section 5).
 */
export type Verdict = { readonly ok: boolean; readonly why: string; readonly lowers?: string };
/** An exit check: pure, over facts, with the sentence it stands for and the record types it reads. */
export type Check = { readonly says: string; readonly reads: readonly string[]; readonly check: (_f: Facts) => Verdict };

const recordsOf = (f: Facts, type: string): readonly Rec[] => f.records.get(type) ?? [];

/** The guard that holds once a record of every named type exists. */
export const has = (...types: readonly string[]): Guard => ({
  says: `${types.join(" and ")} exist${types.length === 1 ? "s" : ""}`,
  reads: types,
  holds: (f) => types.every((t) => recordsOf(f, t).length > 0),
});

/** The guard that holds once every named activity of this run is met. */
export const met = (...activities: readonly string[]): Guard => ({
  says: `${activities.join(" and ")} met`,
  reads: [],
  holds: (f) => activities.every((a) => f.met.has(a)),
});

/** The guard that holds when every one of the given guards holds. */
export const both = (...guards: readonly Guard[]): Guard => ({
  says: guards.map((g) => g.says).join(", and "),
  reads: [...new Set(guards.flatMap((g) => g.reads))],
  holds: (f) => guards.every((g) => g.holds(f)),
});

/**
 * The check that passes when at least `least` records of the type exist and `problem` finds nothing wrong with any of
 * them. `problem` answers what is wrong with one record, or null.
 */
export const every = (type: string, says: string, problem: (_r: Rec) => string | null, least = 1): Check => ({
  says,
  reads: [type],
  check: (f) => {
    const rs = recordsOf(f, type);
    if (rs.length < least) return { ok: false, why: `${type} holds ${rs.length} record${rs.length === 1 ? "" : "s"}, and at least ${least} ${least === 1 ? "is" : "are"} needed` };
    const wrong = rs.flatMap((r) => { const p = problem(r); return p === null ? [] : [`${r.id}: ${p}`]; });
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: `${rs.length} ${type} record${rs.length === 1 ? "" : "s"}, each ${says}` };
  },
});

/**
 * The check that passes when the judge task gave a passing answer for every record it judged, and judged one at least.
 * With several passing answers (`yes`, `no`) it only asks that every record got an answer, for a check that reads the
 * answers themselves.
 */
export const judged = (task: string, ...pass: readonly [string, ...string[]]): Check => ({
  says: `${task} answered ${pass.join(" or ")} for every record it judged`,
  reads: [],
  check: (f) => {
    const v = f.verdicts.get(task);
    if (!v || v.size === 0) return { ok: false, why: `${task} has judged nothing in this run` };
    const off = [...v].filter(([, a]) => !pass.includes(a)).map(([id, a]) => `${id} is ${a}`);
    return off.length ? { ok: false, why: `${task}: ${off.join(", ")}` } : { ok: true, why: `${task} answered ${pass.join(" or ")} for all ${v.size}` };
  },
});

/**
 * The check that passes when one of the given checks passes, tried in order: the first that passes answers, with its
 * reason and anything it lowers. When none passes, the reason names every failure.
 */
export const anyOf = (...checks: readonly Check[]): Check => ({
  says: checks.map((c) => c.says).join(", or "),
  reads: [...new Set(checks.flatMap((c) => c.reads))],
  check: (f) => {
    const vs: Verdict[] = [];
    for (const c of checks) {
      const v = c.check(f);
      if (v.ok) return v;
      vs.push(v);
    }
    return { ok: false, why: vs.map((v) => v.why).join("; or ") };
  },
});

/** The check that passes when every one of the given checks passes. Its reason is the first failure, else every pass. */
export const allOf = (...checks: readonly Check[]): Check => ({
  says: checks.map((c) => c.says).join(", and "),
  reads: [...new Set(checks.flatMap((c) => c.reads))],
  check: (f) => {
    const vs = checks.map((c) => c.check(f));
    const bad = vs.find((v) => !v.ok);
    const lowers = vs.flatMap((v) => v.lowers ? [v.lowers] : []);
    return bad ?? { ok: true, why: vs.map((v) => v.why).join("; "), ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
});

/** A prompt, kept in the program module beside the task that sends it (B15 rule 8). Its id names it in the trace. */
export type Prompt = { readonly id: string; readonly text: string };

/** Who performs a task. Fixed by its kind. */
export type Performer = "code" | "worker" | "person";

/** A task a model writes: read inputs, fetch outside sources, generate, validate against the schema, write as drafted. */
export type GenerateTask = {
  readonly kind: "generate";
  readonly title: string;
  readonly reads: readonly string[];
  readonly writes: string;
  /** The schema the drafts are validated against, by its file name under records/. */
  readonly schema: string;
  readonly prompt: Prompt;
  /** Outside sources a fetch step reads through the connection port before the model is asked. */
  readonly fetches?: readonly string[];
  /**
   * The fields of an existing record this task writes, as dotted paths (`cells.rivalry`). Code copies only these from
   * the model's draft into the record as it stands, so a task never overwrites what another task wrote. Unset, the
   * draft is the whole record.
   */
  readonly owns?: readonly string[];
  /** Saved answers a test or an eval replays in place of the model (run lifecycle, seam 6). Not read by the runner yet. */
  readonly fixtures?: readonly string[];
};
/** A task a model answers: one closed question per record, the answer one of `answers`. */
export type JudgeTask = {
  readonly kind: "judge";
  readonly title: string;
  readonly judges: string;
  readonly question: Prompt;
  readonly answers: readonly [string, ...string[]];
  /** Saved answers a test or an eval replays in place of the model (run lifecycle, seam 6). Not read by the runner yet. */
  readonly fixtures?: readonly string[];
};
/** A task code settles by a pure rule over the facts, writing what the rule worked out. */
export type ComputeTask = {
  readonly kind: "compute";
  readonly title: string;
  readonly reads: readonly string[];
  readonly writes: string;
  readonly compute: (_f: Facts) => readonly Rec[];
};
/** A task one of the hand-written code steps settles (engine/element-code): it reads records and writes nothing. */
export type RuleTask = { readonly kind: "rule"; readonly title: string; readonly code: CodeStep & { readonly kind: "body"; readonly run: CodeBody } };
/**
 * A task a person settles: read the drafts, ask the person, write as confirmed. The person answers confirm or reject for
 * the drafts of `writes` that `only` picks from the facts (all of them when unset), and a confirm writes the fields of `confirm` into
 * each, through the door as that person. With nothing to confirm the task asks no one.
 */
export type PersonTask = {
  readonly kind: "person"; readonly title: string; readonly reads: readonly string[]; readonly writes: string; readonly asks: Prompt;
  readonly confirm: Readonly<Record<string, unknown>>;
  readonly only?: (_r: Rec, _f: Facts) => boolean;
  /** How long the person has before the reminder and then the delegate (run lifecycle, seam 5), as an ISO 8601 duration. Not enforced yet. */
  readonly deadline?: string;
};
/**
 * A task code settles by reading what records cite (B16 5.2 E8): read the records of `of`, fetch every page they cite,
 * hash it, and write back each record whose citations changed. A first read keeps the page's sha256 and `fetched`; a
 * read that differs or fails writes `changed`. See engine/program/sources.ts.
 */
export type SourcesTask = { readonly kind: "sources"; readonly title: string; readonly of: readonly string[] };
/** A task that sends outside: compile, hold until approved, send. */
export type SendTask = { readonly kind: "send"; readonly title: string; readonly reads: readonly string[]; readonly sends: string };
/** A task nobody has written yet, with why. A check counts it until it is zero. */
export type HoleTask = { readonly kind: "hole"; readonly title: string; readonly reason: string };

export type Task = GenerateTask | JudgeTask | ComputeTask | RuleTask | SourcesTask | PersonTask | SendTask | HoleTask;

/** The performer each task kind has. A hole has none yet. */
export const performerOf = (t: Task): Performer | null =>
  t.kind === "generate" || t.kind === "judge" ? "worker" : t.kind === "person" ? "person" : t.kind === "hole" ? null : "code";

/**
 * One constructor per allowed pair of operation and performer (B15 section 4). There is no worker decide and no code
 * ask, so neither can be written.
 */
export const task = {
  worker: {
    generate: (t: Omit<GenerateTask, "kind">): GenerateTask => ({ kind: "generate", ...t }),
    judge: (t: Omit<JudgeTask, "kind">): JudgeTask => ({ kind: "judge", ...t }),
  },
  code: {
    compute: (t: Omit<ComputeTask, "kind">): ComputeTask => ({ kind: "compute", ...t }),
    sources: (t: Omit<SourcesTask, "kind">): SourcesTask => ({ kind: "sources", ...t }),
    rule: (title: string, code: CodeStep): RuleTask => {
      if (code.kind !== "body") throw new Refused({ rule: "program-definition", message: `${code.from}#${code.step} is a test, so it guards an activity and settles no task` });
      return { kind: "rule", title, code };
    },
  },
  person: (t: Omit<PersonTask, "kind">): PersonTask => ({ kind: "person", ...t }),
  send: (t: Omit<SendTask, "kind">): SendTask => ({ kind: "send", ...t }),
  hole: (title: string, reason: string): HoleTask => ({ kind: "hole", title, reason }),
};

/** The operations a step may perform. */
export type Op = "read" | "fetch" | "generate" | "validate" | "judge" | "compute" | "ask" | "write" | "compile" | "hold" | "send";

/** One step: what it does, who does it, the node it touches and that node's state before and after. */
export type Step = {
  readonly id: string;
  readonly op: Op;
  readonly by: Performer;
  readonly node: string | null;
  readonly before: string | null;
  readonly after: string | null;
};

const step = (n: number, op: Op, by: Performer, node: string | null = null, before: string | null = null, after: string | null = null): Step =>
  ({ id: `s${n}`, op, by, node, before, after });

/** The step grammar (B15 section 3): the steps a task's kind expands to, in order. A hole has none. Pure. */
export const stepsOf = (t: Task): readonly Step[] => {
  switch (t.kind) {
    case "generate": {
      const fetches = t.fetches ?? [];
      return [
        step(1, "read", "code", t.reads.join(", ") || null, "unchanged", "unchanged"),
        ...fetches.map((f, i) => step(2 + i, "fetch", "code", f, null, "original")),
        step(2 + fetches.length, "generate", "worker"),
        step(3 + fetches.length, "validate", "code"),
        step(4 + fetches.length, "write", "code", t.writes, "absent", "drafted"),
      ];
    }
    case "judge":
      return [step(1, "read", "code", t.judges, "drafted", "drafted"), step(2, "judge", "worker"), step(3, "write", "code", `verdict of ${t.judges}`, "absent", "held in the run")];
    case "compute":
      return [step(1, "read", "code", t.reads.join(", ") || null, "unchanged", "unchanged"), step(2, "compute", "code"), step(3, "write", "code", t.writes, "absent", "computed")];
    case "rule":
      return [step(1, "read", "code", null, "unchanged", "unchanged"), step(2, "compute", "code"), step(3, "write", "code", "the rule's verdict", "absent", "held in the run")];
    case "sources":
      return [step(1, "read", "code", t.of.join(", "), "drafted", "drafted"), step(2, "fetch", "code", "the cited pages", null, "original"), step(3, "compute", "code"), step(4, "write", "code", t.of.join(", "), "drafted", "drafted")];
    case "person":
      return [step(1, "read", "code", t.reads.join(", ") || null, "drafted", "drafted"), step(2, "ask", "person"), step(3, "write", "code", t.writes, "drafted", "confirmed")];
    case "send":
      return [step(1, "compile", "code", t.reads.join(", ") || null), step(2, "hold", "person", t.sends, null, "approved"), step(3, "send", "code", t.sends, "approved", "sent")];
    case "hole":
      return [];
  }
};

/** An activity: the element it stands for, an entry guard, an exit check, the tests that say whether it is needed, and its tasks. */
export type Activity = {
  readonly title: string;
  readonly entry: Guard;
  readonly exit: Check;
  /** Hand-written tests (engine/element-code): the activity is needed only while every one holds. */
  readonly when?: readonly (CodeStep & { readonly kind: "test"; readonly run: Test })[];
  readonly tasks: Readonly<Record<string, Task>>;
};

/** An activity, as written in a program module. */
export const activity = (a: Activity): Activity => a;

/** The guard of an activity nobody has written yet: it never holds, so the run says what is missing. */
export const unwritten: Guard = { says: "the activity is written", reads: [], holds: () => false };
/** The exit check of an activity nobody has written yet: it never passes. */
export const unchecked: Check = { says: "its exit check is written", reads: [], check: () => ({ ok: false, why: "no exit check is written yet" }) };

/** A test as an activity's `when`: the entry must be a test, not a body. */
export const asWhen = (code: CodeStep): CodeStep & { readonly kind: "test"; readonly run: Test } => {
  if (code.kind !== "test") throw new Refused({ rule: "program-definition", message: `${code.from}#${code.step} is a body, so it settles a task and guards no activity` });
  return code;
};

/**
 * The program's definition: the level 3 element it belongs to, its activities by id in the order they are written,
 * how many times an unmet activity goes back to its tasks before a person is asked, and the code steps attached to the
 * process that no activity holds yet.
 */
export type ProgramDef = {
  /** What the process is called where a person reads it. The generator writes APQC's name here; an element holds only APQC's id (EE-483). */
  readonly title?: string;
  readonly activities: Readonly<Record<string, Activity>>;
  readonly maxTries?: number;
  readonly unplaced?: readonly CodeStep[];
  /**
   * What starts the program (run lifecycle, seam 3). A program may have several; due works out each one and reports
   * the most pressing (B15 section 9). `check-programs` refuses a cycle among record-state triggers (B15 8.3).
   */
  readonly triggers?: readonly ProgramTrigger[];
  /**
   * What must exist before the program may run (EE-217's prerequisites, moved from the workflow file into the
   * program, B15 section 9): `meetings`, the processes whose program a meeting must have walked with its goal
   * reached, and `records`, record refs that must be live.
   */
  readonly requires?: ProgramRequires;
  /**
   * The record types the process writes that no task of it writes yet, carried from the workflow it replaced until
   * its tasks are written (row B6), so the prerequisites lock still knows who writes a route. Each is the imported
   * record type module's handle, never a route written out (EE-483); the facts work out the route.
   */
  readonly writes?: readonly RecordHandle[];
  /** The record types the process reads, each required or optional (run lifecycle, seam 4). */
  readonly inputs?: readonly ProgramInput[];
  /** The most model calls one run may make (run lifecycle, seam 7). Unset is no limit yet. */
  readonly budget?: { readonly modelCalls: number };
};

/**
 * A typed trigger (B15 section 8.3): a request through the door, a clock slot, or a record reaching a named state. A
 * record state names its record type by the imported module's handle, never by a route written out (EE-483).
 */
export type ProgramTrigger =
  | { readonly kind: "request" }
  | { readonly kind: "schedule"; readonly every: Every; readonly during?: "campaign" | "sprint" }
  | { readonly kind: "record-state"; readonly type: RecordHandle; readonly state: string; readonly during?: "campaign" | "sprint" };
/**
 * A schedule's slot. `once` is due until one run finishes (what the old intake workflows were); the others are a
 * cadence from the last finished run. `during`, on a schedule or a record state, holds the trigger to an open campaign
 * or sprint that covers the program, and a record state then counts only from the time box's start.
 */
export type Every = "once" | "daily" | "weekly" | "monthly" | "quarterly";
/** The program's prerequisites (EE-217): program keys a meeting walked, and record refs that are live. */
/** `meetings` names each program by the handle of its process element and `records` each record type by its module's handle, never by a key or a route written out (EE-483). */
export type ProgramRequires = { readonly meetings?: readonly ElementId[]; readonly records?: readonly RecordHandle[] };
/** One input of a process: a missing required input keeps its activities shut, a missing optional one lowers the grade. */
export type ProgramInput = { readonly type: string; readonly required: boolean };
/**
 * The element a program performs, as the engine reads it. The metamodel's element (functions/metamodel/element.ts) has
 * these fields and more; the engine names only these, so it imports nothing from the functions unit.
 */
export type ProgramElement = { readonly id: string; readonly level: number };
export type Program = ProgramDef & { readonly element: ProgramElement; readonly id: string };

/** A level 3 process's program. Only a level 3 element has one (B15 rule 1). */
export const process = (element: ProgramElement, def: ProgramDef): Program => {
  if (element.level !== 3) throw new Refused({ rule: "program-definition", message: `${element.id} is level ${element.level}; only a level 3 process has a program` });
  return { ...def, element, id: element.id };
};

/** How many tries an activity gets before a person is asked. An unvalidated prior, the same as B15's model. */
export const DEFAULT_TRIES = 3;

/** The derived state of one activity (B15 section 5), worked out on every read and never stored. */
export type ActivityState = "waiting" | "open" | "met" | "unmet" | "ended";

/**
 * An activity's state from the facts and from what the run has seen of it: how many times its tasks ran, whether the
 * last check failed and whether a person ended it. Pure, the statechart of B15 section 5.
 */
export const activityState = (a: Activity, f: Facts, id: string, seen: { readonly tries: number; readonly failed: boolean; readonly ended: boolean }): ActivityState =>
  f.met.has(id) ? "met" : seen.ended ? "ended" : seen.failed ? "unmet" : a.entry.holds(f) ? "open" : "waiting";

/** Every record type one activity's guard, check and tasks name. Pure. */
const typesIn = (a: Activity): readonly string[] => [
  ...a.entry.reads, ...a.exit.reads,
  ...Object.values(a.tasks).flatMap((t) => t.kind === "generate" || t.kind === "compute" || t.kind === "person" ? [...t.reads, t.writes] : t.kind === "judge" ? [t.judges] : t.kind === "sources" ? t.of : t.kind === "send" ? t.reads : []),
];

/** Every record type a program reads or writes, for the runner to read before each activity. */
export const typesOf = (p: Program): readonly string[] => [...new Set(Object.values(p.activities).flatMap(typesIn))].toSorted();

/** The record types the program's tasks write. Every other type it reads is an input. Pure. */
export const writtenTypes = (p: Program): ReadonlySet<string> => new Set(Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) =>
  t.kind === "generate" || t.kind === "compute" || t.kind === "person" ? [t.writes] : t.kind === "sources" ? t.of : [])));

/**
 * What a program sees of what was read. A draft of an input is left out, so guards, checks and tasks find it missing. A
 * draft of a type the program writes is its own work and stays, because its tasks fill it, a person confirms it and its
 * checks say which state they want. Pure.
 */
export const seenBy = (p: Program, read: ReadonlyMap<string, readonly ReadRec[]>): Seen => {
  const own = writtenTypes(p);
  const inputs = [...read].filter(([type]) => !own.has(type));
  return {
    records: new Map([...read, ...inputs.map(([type, rs]) => [type, rs.filter((r) => r.draft === undefined)] as const)]),
    drafts: new Map(inputs.map(([type, rs]) => [type, rs.filter((r) => r.draft !== undefined)] as const)),
  };
};

/** Why each draft was left out, as the end of a reason: empty when there are none. Pure. */
export const endOf = (drafts: readonly string[]): string => drafts.length ? `; ${draftsLine(drafts)}` : "";
/** The drafts left out of these record types, as the end of a reason: empty when there are none. Pure. */
export const leftOut = (seen: Seen, types: readonly string[]): string => endOf(types.flatMap((t) => seen.drafts.get(t) ?? []).flatMap((r) => r.draft ?? []));

/** The records an activity was met by: each input it read since it opened, as `type/id`, with the version it read. */
export type MetBy = ReadonlyMap<string, string>;

/** The inputs an activity reads that count now, as `type/id` with the record: what it is met by if it is met on this read. Pure. */
export const inputsRead = (p: Program, a: Activity, seen: Seen): ReadonlyMap<string, Rec> => {
  const own = writtenTypes(p);
  return new Map([...new Set(typesIn(a))].filter((t) => !own.has(t)).flatMap((t) => (seen.records.get(t) ?? []).map((r) => [`${t}/${r.id}`, r] as const)));
};

/**
 * Why an activity that was met reads as not met again: each record it was met by that is in draft on this read, with the
 * reason every reader of a draft gives (EE-496, DR-19). Empty while it stays met. A draft it never read, and a draft of
 * a type the program writes, reopen nothing. Pure.
 */
export const backInDraft = (seen: Seen, metBy: MetBy): readonly string[] =>
  [...seen.drafts].flatMap(([type, rs]) => rs.flatMap((r) => r.draft !== undefined && metBy.has(`${type}/${r.id}`) ? [r.draft] : []));

/** Where a program is still open. Every kind is counted until it is zero (B15 rule 2). */
export type ProgramHole =
  | { readonly kind: "no-activity"; readonly at: string }
  | { readonly kind: "no-task"; readonly at: string }
  | { readonly kind: "task"; readonly at: string; readonly why: string }
  | { readonly kind: "guard"; readonly at: string }
  | { readonly kind: "check"; readonly at: string }
  | { readonly kind: "unplaced-code"; readonly at: string };

/** Every hole of a program. Pure. */
export const holesOf = (p: Program): readonly ProgramHole[] => {
  const acts = Object.entries(p.activities);
  return [
    ...(acts.length === 0 ? [{ kind: "no-activity" as const, at: p.id }] : []),
    ...acts.flatMap(([id, a]): ProgramHole[] => [
      ...(a.entry === unwritten ? [{ kind: "guard" as const, at: id }] : []),
      ...(a.exit === unchecked ? [{ kind: "check" as const, at: id }] : []),
      ...(Object.keys(a.tasks).length === 0 ? [{ kind: "no-task" as const, at: id }] : []),
      ...Object.entries(a.tasks).flatMap(([tid, t]) => t.kind === "hole" ? [{ kind: "task" as const, at: tid, why: t.reason }] : []),
    ]),
    ...(p.unplaced ?? []).map((c) => ({ kind: "unplaced-code" as const, at: `${c.from}#${c.step}` })),
  ];
};

/** The record as it stands with only the owned paths taken from the draft. Pure. */
export const mergeOwned = (current: Readonly<Record<string, unknown>>, draft: Readonly<Record<string, unknown>>, owns: readonly string[]): Record<string, unknown> => {
  const out = structuredClone(current) as Record<string, unknown>;
  for (const path of owns) {
    const keys = path.split(".");
    let from: unknown = draft;
    for (const k of keys) from = from !== null && typeof from === "object" ? (from as Record<string, unknown>)[k] : undefined;
    if (from === undefined) continue;
    let at = out;
    for (const k of keys.slice(0, -1)) {
      const next = at[k];
      at = (at[k] = next !== null && typeof next === "object" ? next : {}) as Record<string, unknown>;
    }
    at[keys[keys.length - 1] as string] = from;
  }
  return out;
};

/** The task ids below APQC: parent.N1, parent.N2 and so on (B15 rule 7). */
export const taskId = (parent: string, n: number): string => `${parent}.N${n}`;
