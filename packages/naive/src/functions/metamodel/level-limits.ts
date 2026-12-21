// The limits of each level, as the levels view states them (B1, "The levels at a glance" and "Level 6 allowed
// operation-to-engine pairs"): what each level is, where its names come from, whether it may own records, whether it
// performs, how its ICOM is made, and which engines may perform each step operation. One table, read by the rules
// below and by `limitsOf`, which prints a level's limits. A test holds the table equal to the view's two tables.
//
//   node packages/naive/src/functions/metamodel/level-limits.ts 4   print the limits of level 4
import { Effect } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { out } from "../../core/effect/print.ts";
import { runMain } from "../../core/effect/run.ts";
import { stepsOf, type Op, type Performer, type Program, type Step } from "../../engine/program/program.ts";
import { LEVELS, type Level } from "./element.ts";

/** The four engines a step is performed by (B1, Structure). */
export const ENGINES = ["code", "judge", "model", "person"] as const;
export type Engine = typeof ENGINES[number];

/** The six level 6 operations (B1, Structure). */
export const OPERATIONS = ["store", "compute", "compile", "judge", "decide", "communicate"] as const;
export type Operation = typeof OPERATIONS[number];

/** One row of the view's levels table, with the two limits a rule reads. */
export type LevelLimit = {
  readonly level: Level;
  /** What the level is, as the view's "Is" column says it. */
  readonly is: string;
  readonly namesFrom: string;
  /** The view's "Owns records" column. */
  readonly ownsRecords: string;
  readonly icom: string;
  /** Whether an element of this level may own records. */
  readonly owns: boolean;
  /** Whether the level performs work itself; null where the view does not say. */
  readonly performs: boolean | null;
};

/** One row of the view's level 6 table: an operation, the engines allowed to perform it, and the view's words. */
export type OperationLimit = { readonly operation: Operation; readonly engines: readonly Engine[]; readonly says: string };

/**
 * The view's levels at a glance. `owns` follows the "Owns records" column: levels 0 to 2 own records, the process group
 * lowest. `performs` is false where the view says the level performs nothing (the activity), true where it hands work to
 * a performer or an engine (the task and the step), and null where it does not say.
 */
export const LEVEL_LIMITS: readonly LevelLimit[] = [
  { level: 0, is: "Versioned model of one enterprise (A-0 context, A0 wiring); not the company, people, the Naive platform or a harness", namesFrom: "Naive", ownsRecords: "Cross-function records (B7)", icom: "A-0: venture-to-outside; A0: function-to-function", owns: true, performs: null },
  { level: 1, is: "Lasting division of work by kind of result, one accountable owner role", namesFrom: "APQC PCF 8.0 category, verbatim (13)", ownsRecords: "Cross-group records", icom: "Authored, person-confirmed, versioned; groups must fit inside", owns: true, performs: null },
  { level: 2, is: "Coherent part of a function's work, accountable for one body of output and one master document", namesFrom: "APQC, verbatim", ownsRecords: "Lowest level owning records (one master record)", icom: "Computed from processes, checked against level 1", owns: true, performs: null },
  { level: 3, is: "Repeatable transformation with trigger, typed primary result, end state, quality/rate/cost measures", namesFrom: "APQC, verbatim", ownsRecords: "None", icom: "Authored here first", owns: false, performs: null },
  { level: 4, is: "One key milestone / state a process run passes through (parallel activities are parallel regions); entry guard and exit check, performs nothing itself", namesFrom: "APQC, or Naive after membership test (B5)", ownsRecords: "None (writes only)", icom: "Refines parent's", owns: false, performs: false },
  { level: 5, is: "Smallest piece handed to one performer with code-checkable done condition; open to per-business customization (13.1.2); implicit single task if activity has none", namesFrom: "APQC, or Naive after membership test", ownsRecords: "None", icom: "Refines parent's", owns: false, performs: true },
  { level: 6, is: "One act on one node by one engine; decomposition stops here; idempotent on retry (evidence first)", namesFrom: "Naive", ownsRecords: "None", icom: "Refines task's", owns: false, performs: true },
];

/**
 * The view's level 6 allowed pairs. For `judge` the engine is the judge: code reading the answer at a line is a step of
 * its own. For `communicate` the engine is code, and what it may send is held by the send task's hold step (B15).
 */
export const OPERATION_LIMITS: readonly OperationLimit[] = [
  { operation: "store", engines: ["code", "model", "person"], says: "code (captured source), model (draft accepted by person or gate), person" },
  { operation: "compute", engines: ["code"], says: "code only" },
  { operation: "compile", engines: ["code"], says: "code only" },
  { operation: "judge", engines: ["judge"], says: "the judge answering a written question; code reads the answer at a line" },
  { operation: "decide", engines: ["person"], says: "person only (a rule-settled answer is a compute, not a decide)" },
  { operation: "communicate", engines: ["code"], says: "code sends only what a person approved or a standing approval covers" },
];

/**
 * The engines a program's performer can be (B15 rule 4): code is code, a person is a person, and a worker is a model,
 * which writes words, or the judge, which answers a written question.
 */
export const PERFORMER_ENGINES: Readonly<Record<Performer, readonly Engine[]>> = { code: ["code"], worker: ["model", "judge"], person: ["person"] };

/** A problem a level limit rule found. */
export type LimitProblem = { readonly at: string; readonly rule: "engine-not-allowed"; readonly detail: string };

/** The B1 operation a program step's operation names, or null when it names none. */
export const operationOf = (op: Op): Operation | null => OPERATIONS.find((o) => o === op) ?? null;

/** Every step whose operation is a B1 operation and whose performer is not an engine the operation allows. Pure. */
export const stepEngineProblems = (at: string, steps: readonly Step[]): LimitProblem[] => steps.flatMap((s) => {
  const op = operationOf(s.op);
  const allowed = OPERATION_LIMITS.find((o) => o.operation === op)?.engines;
  if (op === null || allowed === undefined) return [];
  const can = PERFORMER_ENGINES[s.by];
  return can.some((e) => allowed.includes(e)) ? [] : [{ at, rule: "engine-not-allowed" as const, detail: `step ${s.id} is ${op}, performed by ${s.by} (${can.join(" or ")}); the levels view allows ${allowed.join(" or ")}` }];
});

/** The steps of every task of a program, held to the operation-to-engine table. Pure. */
export const programEngineProblems = (p: Program): LimitProblem[] =>
  Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => stepEngineProblems(id, stepsOf(t))));

/** The limits of one level, as lines a person reads. Pure. */
export const limitsOf = (level: Level): string[] => {
  const l = LEVEL_LIMITS.find((x) => x.level === level);
  if (l === undefined) return [];
  return [
    `level ${level} ${LEVELS[level]}`,
    `is: ${l.is}`,
    `names from: ${l.namesFrom}`,
    `owns records: ${l.owns ? "yes" : "no"}, ${l.ownsRecords}`,
    `ICOM: ${l.icom}`,
    `performs: ${l.performs === null ? "the levels view does not say" : l.performs ? "yes" : "no"}`,
    ...(level === 6 ? ["operations, each with the engines allowed to perform it:", ...OPERATION_LIMITS.map((o) => `  ${o.operation}: ${o.engines.join(", ")} (${o.says})`)] : []),
  ];
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = Number(process.argv[2]);
  await runMain(Effect.gen(function* () {
    if (!LEVEL_LIMITS.some((l) => l.level === arg)) return yield* new CannotRun({ message: `give a level from 0 to 6, not ${process.argv[2] ?? "nothing"}` });
    for (const line of limitsOf(arg as Level)) yield* out(line);
  }));
}
