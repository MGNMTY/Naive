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

export const LEVEL_LIMITS: readonly LevelLimit[] = [];

export const OPERATION_LIMITS: readonly OperationLimit[] = [];

/** The engines a program's performer can be. */
export const PERFORMER_ENGINES: Readonly<Record<Performer, readonly Engine[]>> = { code: [], worker: [], person: [] };

/** A problem a level limit rule found. */
export type LimitProblem = { readonly at: string; readonly rule: "engine-not-allowed"; readonly detail: string };

/** The B1 operation a program step's operation names, or null when it names none. */
export const operationOf = (_op: Op): Operation | null => null;

/** Every step whose operation is a B1 operation and whose performer is not an engine the operation allows. Pure. */
export const stepEngineProblems = (_at: string, _steps: readonly Step[]): LimitProblem[] => [];

/** The steps of every task of a program, held to the operation-to-engine table. Pure. */
export const programEngineProblems = (_p: Program): LimitProblem[] => [];

/** The limits of one level, as lines a person reads. Pure. */
export const limitsOf = (_level: Level): string[] => [];

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = Number(process.argv[2]);
  await runMain(Effect.gen(function* () {
    if (!LEVEL_LIMITS.some((l) => l.level === arg)) return yield* new CannotRun({ message: `give a level from 0 to 6, not ${process.argv[2] ?? "nothing"}` });
    for (const line of limitsOf(arg as Level)) yield* out(line);
  }));
}
void LEVELS;
void stepsOf;
