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

const START = "absent";
const froms = (from: string | readonly string[]): readonly string[] => (typeof from === "string" ? [from] : from);

/** The states a chain of these rows reaches from `at`, `at` included. */
function reached(at: string, moves: RecordKind["moves"]): ReadonlySet<string> {
  const seen = new Set([at]);
  for (const here of seen) for (const m of moves) if (m.to !== "same" && froms(m.from).includes(here)) seen.add(m.to);
  return seen;
}

/** 3: it starts itself, because a timer or a cause of its own fires. */
const starts = (k: RecordKind): string | null =>
  k.raises !== undefined || Object.values(k.states).some((s) => s.timers?.length) ? "it has a timer or raises an event of its own" : null;

/** 5: a state still being worked waits for a system or a party that is not one of our people. */
function waitsOutside(k: RecordKind): string | null {
  for (const m of k.moves) {
    const by = k.events[m.on]?.by;
    if (by?.who !== "system" && by?.who !== "party") continue;
    const at = froms(m.from).find((s) => ["proposed", "open"].includes(k.states[s]?.stage ?? ""));
    if (at !== undefined) return `${at} waits for ${typeof by.id === "string" ? by.id : by.who} to send ${m.on}, which may never come`;
  }
  return null;
}

/** 7: it is done though no person said yes on the way. */
function doneUnseen(k: RecordKind): string | null {
  const alone = reached(START, k.moves.filter((m) => k.events[m.on]?.by.who !== "person"));
  const done = [...alone].find((s) => k.states[s]?.stage === "done");
  return done === undefined ? null : `it reaches ${done} with no person's yes on the way`;
}

/** 11: a state from which no row leads to an end, so what is stopped there stays there. */
function neverEnds(k: RecordKind): string | null {
  const ends = (s: string): boolean => k.states[s]?.absorbing === true || k.states[s]?.stage === "gone";
  const stuck = Object.keys(k.states).find((s) => s !== START && ![...reached(s, k.moves)].some(ends));
  return stuck === undefined ? null : `${stuck} never reaches an end`;
}

/** 10: no lifecycle says when two records are about the same thing. */
const TWO_ALIKE = "only the type can say when two of it are about the same thing, and what happens to the second";

/** The questions the type answers itself, in order. Pure. */
export function ownRows(kind: RecordKind): readonly OwnRow[] {
  const why: readonly (readonly [number, string | null])[] = [[3, starts(kind)], [5, waitsOutside(kind)], [7, doneUnseen(kind)], [10, TWO_ALIKE], [11, neverEnds(kind)]];
  return why.flatMap(([n, w]) => (w === null ? [] : [{ n, why: w }]));
}
