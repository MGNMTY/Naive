// What is owed when a record an element read gets a new version (EE-582, build run-again-on-change). The model is
// docs/master/B2-the-element-contract-icom/models/record-changed.
//
// A master record is kept as dated versions (B7 4.8), so "the record this element read has a newer version" is a fact
// the store can state. Each input says beside itself what its element does then (`changed` on Input, element.ts).
// `owedOnChange` reads that answer for every element that read the record and says what each is owed. It is pure: it
// starts no run and writes no record. Starting a run again belongs to the run mechanism (engine/program), and putting
// an item in front of a person belongs to the phase gate; this function only says which of the two is asked for.
// `naive sets-off --write <record type>` prints the answers. No run and no gate asks for them yet: not built (B2).
//
// Two shapes were sketched. A keeps the answer on the input, as here. B keeps one table per element, keyed by record
// type, apart from the inputs. A is chosen: the answer has one owner, the input it is about, so an input cannot be
// removed and leave its answer behind, and a reader of the element needs no second place to look (EE-543).
import type { ElementId } from "../../core/element-id.ts";
import { CannotRun } from "../../core/effect/errors.ts";
import type { Input, OnChange } from "./element.ts";

/** The failure the acceptance tests throw when `Input` has no `changed` field. No body here fails with it any more. */
export const notBuilt = (): CannotRun => new CannotRun({ message: "not built (run-again-on-change)" });

/** The answer of an input that states none: the change is raised at the next phase gate (EE-582). */
export const DEFAULT_ANSWER: OnChange = "raise-at-gate";

/**
 * What a run started again may do to a record a person already approved: its result waits beside the approved one until
 * a person takes it or keeps the old one (EE-543, EE-582). It is the only value, so no caller can ask for an overwrite.
 */
export const ON_APPROVED = "wait-beside";
export type OnApproved = typeof ON_APPROVED;

/**
 * The name of one version of a record: its number on a dated record, or the hash of its value, which is what a run
 * keeps of what it read (engine/program/run.ts). Two are the same version or they are not. Neither is ever the later.
 */
export type Version = number | string;

/** A record got a new version: which record type, which version it holds now (never an older one), and who wrote it. */
export interface RecordChange {
  readonly record: string;
  readonly version: Version;
  readonly by: { readonly element: ElementId } | { readonly person: string };
}

/**
 * One element's reading of a record: the input it read it through, the version its last run read (null when it has
 * never run), and whether a person approved a record that run wrote.
 */
export interface Reading {
  readonly element: ElementId;
  readonly input: Input;
  readonly read: Version | null;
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
 *   approved, or null when the last run wrote none. It holds as of the ask, and a person may approve after it, so the
 *   run mechanism asks again as it starts the run.
 * - LeftAlone: nothing is done, and `why` says which of the four reasons holds.
 */
export type Owed =
  | { readonly _tag: "RaiseAtGate"; readonly element: ElementId; readonly record: string; readonly version: Version; readonly declared: boolean }
  | { readonly _tag: "RunAgain"; readonly element: ElementId; readonly record: string; readonly version: Version; readonly key: string; readonly approved: OnApproved | null }
  | { readonly _tag: "LeftAlone"; readonly element: ElementId; readonly record: string; readonly version: Version; readonly why: LeftWhy };

/** Why a reading is owed nothing whatever its input says, or null when the input's answer decides. Pure. */
const settledBy = (change: RecordChange, { element, read }: Reading): LeftWhy | null => {
  if (read === null) return "never-read";
  if ("element" in change.by && change.by.element === element) return "own-write";
  return read === change.version ? "already-read" : null;
};

/** What one reading is owed. Pure. */
const owedTo = (change: RecordChange, reading: Reading): Owed => {
  const about = { element: reading.element, record: change.record, version: change.version };
  const why = settledBy(change, reading);
  if (why !== null) return { _tag: "LeftAlone", ...about, why };
  const stated = reading.input.changed, answer = stated ?? DEFAULT_ANSWER;
  switch (answer) {
    case "raise-at-gate": return { _tag: "RaiseAtGate", ...about, declared: stated !== undefined };
    case "run-again": return { _tag: "RunAgain", ...about, key: `${about.element}:${about.record}:${about.version}`, approved: reading.approved ? ON_APPROVED : null };
    case "leave": return { _tag: "LeftAlone", ...about, why: "declared" };
  }
};

/** This record changed: what is owed for each element that read it, one answer per reading and in the readings' order. Pure. */
export const owedOnChange = (change: RecordChange, readings: readonly Reading[]): readonly Owed[] =>
  readings.map((reading) => owedTo(change, reading));

/** A person's answer to a raised item at a phase gate: run the element again, keep what is there, or skip. Each is recorded. */
export interface GateAnswer {
  readonly element: ElementId;
  readonly record: string;
  readonly version: Version;
  readonly answer: "run-again" | "keep" | "skip";
}

/**
 * The raised items no answer covers, in the order raised. The business may leave a phase only when this is empty; a
 * skip is an answer, so a skip never blocks (C1 3.1). Pure.
 */
export const unanswered = (raised: readonly Owed[], answers: readonly GateAnswer[]): readonly Owed[] =>
  raised.filter((item) => item._tag === "RaiseAtGate"
    && !answers.some((a) => a.element === item.element && a.record === item.record && a.version === item.version));
