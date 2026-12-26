// One worked example for each silent activity, so its specification can be run and not only read: a small test business,
// what the activity leaves there, and what it does in each state its inputs can be in (EE-543). Every value is made up.
import type { RecordHandle } from "../../../records/record-type.ts";

/** One record of a test business. */
export interface Rec { readonly record: RecordHandle; readonly id: string; readonly value: Readonly<Record<string, unknown>> }
/** A record of a type kept in one file may carry no id, so its type's name stands in. */
export const rec = <T extends object>(record: RecordHandle & { readonly view: () => { readonly Type: T } }, value: T): Rec =>
  ({ record, id: "id" in value && typeof value.id === "string" ? value.id : record.id, value: value as Rec["value"] });

/**
 * The figures a run works out, by the words `worksOut` gives them, each with its exact value. The run says each one on a
 * line of its own, as `<the words>: <the value as JSON>`, and stores none. Null means this state cannot give the figure,
 * and then the run must not say it.
 */
export type Figures = Readonly<Record<string, unknown>>;

/** What a run leaves: the records it writes or changes, each whole, and the figures it says. */
export interface Result { readonly leaves: readonly Rec[]; readonly says: Figures }

/** One input put in a state, and what is there after the run. */
export interface InState {
  readonly input: RecordHandle;
  /** Fields replaced on every record of that type (undefined takes one away), or null when nobody has made one. */
  readonly set: Readonly<Record<string, unknown>> | null;
  /** Unset when the activity stops, waits or asks: then nothing is written and no figure is said. */
  readonly then?: Result;
  /** The time it is, when that is not the example's own. */
  readonly now?: string;
}
/** A record the first run left that a person has answered or approved since, an input that changes after that, and what stands then. */
export interface Answered {
  readonly record: RecordHandle;
  readonly set: Readonly<Record<string, unknown>>;
  readonly input: RecordHandle;
  readonly change: Readonly<Record<string, unknown>>;
  /** What the second run writes or changes. Empty when the answer simply stands. */
  readonly leaves: readonly Rec[];
  readonly now?: string;
}

/** The time it is in every example that does not name its own. */
export const TEST_NOW = "2026-03-02T09:00:00Z";
export interface Example {
  readonly now?: string;
  readonly business: readonly Rec[];
  /** What a first run leaves with every input in order. */
  readonly then: Result;
  readonly missing: readonly InState[];
  /** `when` says in words what makes the record not good enough to work from. */
  readonly notGoodEnough: readonly (InState & { readonly when: string })[];
  /** The input changes after a first run that is finished, and the activity runs again. */
  readonly changed: readonly (InState & { readonly then: Result })[];
  /** The input is taken back before the activity runs. */
  readonly takenBack: readonly InState[];
  /** One for each record type a person answers after the activity opened it. */
  readonly answered?: readonly Answered[];
}
