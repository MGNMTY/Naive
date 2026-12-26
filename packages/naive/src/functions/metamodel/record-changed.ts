// What is owed when a record an element read gets a new version. Proposed and not built: this file is the shape, each
// body fails as not built, and the build record docs/master/builds/run-again-on-change.json lists what the owner has not chosen.
//
// A master record is kept as dated versions (B7 4.8), so "the record this element read has a newer version" is a fact
// the store can state. Each input says beside itself what its element does then (`changed` on InputOnChange, element.ts).
// `owedOnChange` reads that answer for every element that read the record and says what each is owed. It is pure: it
// starts no run and writes no record. Starting a run again belongs to the run mechanism (engine/program), and putting
// an item in front of a person belongs to the phase gate; this function only says which of the two is asked for.
//
// Two shapes were sketched. A keeps the answer on the input, as here. B keeps one table per element, keyed by record
// type, apart from the inputs. A is chosen: the answer has one owner, the input it is about, so an input cannot be
// removed and leave its answer behind, and a reader of the element needs no second place to look (EE-543).
import type { ElementId } from "../../core/element-id.ts";
import { CannotRun } from "../../core/effect/errors.ts";
import type { InputOnChange, OnChange } from "./element.ts";

/** The message every body here fails with until the build fills it. The test runner holds the acceptance tests' step by it. */
export const NOT_BUILT = "not built (run-again-on-change)";
/** The failure of a body that is not built: the repository's tagged error for work that cannot run, with that message. */
export const notBuilt = (): CannotRun => new CannotRun({ message: NOT_BUILT });

/** The answer an input gives when it states none. Proposed: the owner has not chosen the default (open choice a). */
export const PROPOSED_DEFAULT: OnChange = "raise-at-gate";

/**
 * What a run started again may do to a record a person already approved. Proposed: the new result waits beside the
 * approved one until a person takes it or keeps the old one (EE-543). The owner has not chosen (open choice c).
 */
export const ON_APPROVED = ["wait-beside", "overwrite", "refuse"] as const;
export type OnApproved = (typeof ON_APPROVED)[number];
export const PROPOSED_ON_APPROVED: OnApproved = "wait-beside";

/** A record got a new version: which record type, which version it now holds, and who wrote it. */
export interface RecordChange {
  readonly record: string;
  readonly version: number;
  readonly by: { readonly element: ElementId } | { readonly person: string };
}

/**
 * One element's reading of a record: the input it read it through, the version its last run read (null when it has
 * never run), and whether a person approved a record that run wrote.
 */
export interface Reading {
  readonly element: ElementId;
  readonly input: InputOnChange;
  readonly read: number | null;
  readonly approved: boolean;
}

/** The reason nothing is done for a reading. Each one is a recorded answer, so leaving alone is never silence. */
export type LeftWhy = "declared" | "own-write" | "never-read" | "already-read";

/**
 * What one element is owed for one change. Every reading gets exactly one, so a record with readers never changes
 * in silence: a change nobody answered cannot otherwise be told from one somebody chose to leave alone.
 * - RaiseAtGate: an item for the next phase gate. `declared` is false when the input stated nothing and the default answered.
 * - RunAgain: asks the run mechanism for one run on the new version. `key` names the element, the record type and the
 *   version, so the same change asked twice is one run. `approved` is what that run may do to a record a person
 *   approved, or null when the last run wrote none.
 * - LeftAlone: nothing is done, and `why` says which of the four reasons holds.
 */
export type Owed =
  | { readonly _tag: "RaiseAtGate"; readonly element: ElementId; readonly record: string; readonly version: number; readonly declared: boolean }
  | { readonly _tag: "RunAgain"; readonly element: ElementId; readonly record: string; readonly version: number; readonly key: string; readonly approved: OnApproved | null }
  | { readonly _tag: "LeftAlone"; readonly element: ElementId; readonly record: string; readonly version: number; readonly why: LeftWhy };

/**
 * This record changed: what is owed for each element that read it, one answer per reading and in the readings' order.
 * Pure. Not built: the body fails as not built, and the acceptance tests in record-changed-test.ts say what it must return.
 */
export function owedOnChange(change: RecordChange, readings: readonly Reading[]): readonly Owed[] {
  throw notBuilt();
}

/** A person's answer to a raised item at a phase gate: run the element again, keep what is there, or skip. Each is recorded. */
export interface GateAnswer {
  readonly element: ElementId;
  readonly record: string;
  readonly version: number;
  readonly answer: "run-again" | "keep" | "skip";
}

/**
 * The raised items no answer covers, in the order raised. The business may leave a phase only when this is empty; a
 * skip is an answer, so a skip never blocks (C1 3.1). Pure. Not built: the body fails as not built.
 */
export function unanswered(raised: readonly Owed[], answers: readonly GateAnswer[]): readonly Owed[] {
  throw notBuilt();
}
