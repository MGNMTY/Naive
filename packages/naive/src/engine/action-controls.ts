// The controls over what one action sets off (EE-484, docs/master/B15-programs/what-an-action-sets-off.md part 4), over
// the programs as written. Rule 2, condition AE-2: one action starts at most a fixed number of runs. Rule 3, condition
// AE-3: two programs one action starts never write one record type with no order between them. The check over the
// programs (../checks/check-programs.ts) fails on both, and `naive sets-off` prints both for one action. The edges are
// `causeEdges` of ./action-effects.ts, and rule 1, the loop check, walks the same ones (`startEdges`, `follows`).
//
//   fanOut(programs)(action)            the programs the action may start with no person in between, in any store
//   unorderedWriters(programs, started) the pairs of started programs that write one record type with no order between
//   controlProblems(programs, setting)  every action over the cap and every unordered pair, as the lines the check fails with
//   controlsOf(programs, setting, a)    both answers for one action, and `controlLines` as lines a person reads
//
// Whether a record exists and which programs have run is the store's, so a read counts as an edge both ways and the
// number is the most any store gives; `setsOff` says what one store gives. A program counts once: one run per process
// and subject (B15 8.4). How many subjects a write is about is not in the programs, so it is not counted.

import { Effect, Schema } from "effect";
import type { Action, CauseEdge, ProgramRecords } from "./action-effects.ts";
import type { NaiveError } from "../core/effect/errors.ts";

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
}
export type AsWritten = ReadonlyMap<string, ProgramAsWritten>;

/** Two started programs that write one record type with no order between them, the lower id first. */
export interface Race { readonly record: string, readonly writers: readonly [string, string] }

const ActionShape = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("start"), program: Schema.String }),
  Schema.Struct({ kind: Schema.Literal("write"), record: Schema.String }),
]);
/** The cap a person sets and the actions agreed to pass it (fan-out.json). */
export const FanOutSetting = Schema.Struct({ says: Schema.String, cap: Schema.Number, exceptions: Schema.Array(Schema.Struct({ action: ActionShape, why: Schema.String })) });
export type FanOutSetting = typeof FanOutSetting.Type;
export const FAN_OUT = "packages/naive/src/engine/fan-out.json";

/** Both controls for one action. */
export interface Controls {
  readonly action: Action,
  readonly fan_out: { readonly runs: number, readonly programs: readonly string[], readonly cap: number, readonly excepted: boolean },
  readonly unordered: readonly Race[],
}

/** The edges by which one program starts another with no person or clock between: a program with a person step sends none, and one that starts only on a schedule gets none. Pure. */
export const startEdges = (_programs: AsWritten): CauseEdge[] => [];

/** Whether edge `f` may follow edge `e` on one chain. Pure. */
export const follows = (_e: CauseEdge, _f: CauseEdge): boolean => false;

/** Every action the programs name: each program starting, and each record type one of them writes, reads or listens for being written. Pure. */
export const everyAction = (_programs: AsWritten): Action[] => [];

/** The programs an action may start with no person in between, its own included, sorted. Pure. */
export const fanOut = (_programs: AsWritten): ((_action: Action) => readonly string[]) => () => [];

/** The unordered writers among the programs one action starts. Pure. */
export const unorderedWriters = (_programs: AsWritten, _started: readonly string[]): Race[] => [];

/** Every rule, as the lines the check fails with. Pure. */
export const controlProblems = (_programs: AsWritten, _setting: FanOutSetting): string[] => [];

/** Both controls for one action. Pure. */
export const controlsOf = (_programs: AsWritten, setting: FanOutSetting, action: Action): Controls =>
  ({ action, fan_out: { runs: 0, programs: [], cap: setting.cap, excepted: false }, unordered: [] });

/** The two controls as lines a person reads. Pure. */
export const controlLines = (_c: Controls): string[] => [];

/** The cap and its exceptions, read from fan-out.json. */
export const readFanOut = Effect.fn("readFanOut")(function* (): Effect.fn.Return<FanOutSetting, NaiveError, "naive/VentureFs"> {
  return { says: "", cap: 0, exceptions: [] };
});
