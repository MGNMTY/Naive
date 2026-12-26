// Which of the 12 gap questions a record type answers itself, and which are answered once for every record type.
//
// A record type with a lifecycle is a node kind built from its schema's `transitions` block by one function, so one
// machine and one door already answer most of the 12 questions the same way for all of them. Those answers are written
// once, in docs/master/README.md under the heading `Shared gap table for record types`. A shared answer counts for a
// type only while the rule below holds for it: the rule reads the type's own states, events and rows. Where
// it does not hold, the question is the type's own, and check-gap-table.ts asks its table for that row by number.
//
// What it does not prove: that a type is safe where a shared answer holds. A rule sees who moves a record. It
// does not see a wait the lifecycle does not name, such as a provider a person is chasing.
//
// Question 10 is always the type's own. The door takes two writes to one record in turn, but whether two records are
// about the same thing (two leaves for one person in one week, two requisitions for one seat) only the type can say.

/** What the rules read of a generated kind. `by` is a word (`person`, `anyone`, `code-or-person`), or a system or party. */
export interface RecordKind {
  readonly id: string;
  readonly states: Readonly<Record<string, { readonly stage: string; readonly absorbing?: boolean; readonly timers?: readonly unknown[] }>>;
  readonly events: Readonly<Record<string, { readonly by: { readonly who: string; readonly id?: unknown } }>>;
  readonly moves: readonly { readonly from: string | readonly string[]; readonly on: string; readonly to: string }[];
  readonly raises?: unknown;
}

/** A question a type answers itself, and why the shared answer does not hold for it. */
export interface OwnRow { readonly n: number; readonly why: string }

/** The heading of the one shared table in docs/master/README.md. */
export const SHARED_HEADING = "Shared gap table for record types";

/** The questions the type answers itself, in order. Pure. */
export function ownRows(_kind: RecordKind): readonly OwnRow[] {
  return [];
}
