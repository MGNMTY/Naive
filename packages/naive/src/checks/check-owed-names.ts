// Every owed name (EE-483): a name an element or a program uses for a thing that has no module to import yet
// (`owed` in packages/naive/src/records/record-type.ts). This check reads the values the element and program modules
// export, not their text, so a name reached through a constant, a contract or a proposal is found where it is used.
// It groups what it finds by kind and by the function whose element names it, and it fails on three things:
//
//   exists    the owed thing has a module now, so the module that owes it must import the real one;
//   two kinds one name is owed as two kinds of thing, except a derived record type and the computation behind it,
//             which one computed output names together;
//   stale     packages/naive/src/checks/owed-names.json does not hold today's counts.
//
// The counts go up as elements' holes fill and down as modules are built, so the file is a report and not a ceiling.
//
//   node packages/naive/src/checks/check-owed-names.ts            check, and print the counts and the list
//   node packages/naive/src/checks/check-owed-names.ts --json     the same as one JSON object, with every place
//   node packages/naive/src/checks/check-owed-names.ts --report > packages/naive/src/checks/owed-names.json
//                                                                 print the report file, to write it again
import { CannotRun } from "../core/effect/errors.ts";
import { runMain } from "../core/effect/run.ts";
import type { Owed } from "../records/record-type.ts";
import { Effect } from "effect";

export const REPORT = "packages/naive/src/checks/owed-names.json";
export const TYPES = "packages/naive/src/records/types";

export type Kind = Owed<string>["owed"];

/** One value the check reads whole: an element or a program, its id, and the function it belongs to. */
export type Root = { readonly id: string, readonly fn: string, readonly value: unknown };

/** One place an owed name is used. */
export type Use = {
  readonly id: string, readonly kind: Kind, readonly why: string, readonly words?: string,
  readonly fn: string, readonly at: string,
  /** Set on a computation that a computed output names beside the owed record type it works out, both under one name. */
  readonly derives?: true,
};

/** What a walk over the roots finds: every use of an owed name, and every real computation, by id, with a place that imports it. */
export type Found = { readonly uses: readonly Use[], readonly computations: ReadonlyMap<string, string> };

/** The things that have a module an element can import: record types by id, computations by id with a place that imports each. */
export type Real = { readonly records: ReadonlySet<string>, readonly computations: ReadonlyMap<string, string> };

/** How many different names each function owes, per kind. A kind nobody owes is left out. */
export type Counts = Readonly<Record<string, Readonly<Partial<Record<Kind, number>>>>>;
export type Report = { readonly says: string, readonly counts: Counts };

/** One owed thing: a name and its kind, the functions that owe it and every place it is used. */
export type OwedThing = { readonly id: string, readonly kind: Kind, readonly functions: readonly string[], readonly at: readonly string[], readonly whys: readonly string[] };

/** Every owed name and every real computation in the roots' values. A root met inside another root is read once, as itself. Pure. */
export const findOwed = (_roots: readonly Root[]): Found => ({ uses: [], computations: new Map() });

/** The uses gathered into one entry per name and kind, by kind and then by name. Pure. */
export const thingsOf = (_uses: readonly Use[]): OwedThing[] => [];

/** The counts of the report: names per function and kind, functions in the order the roots give them. Pure. */
export const countsOf = (_uses: readonly Use[]): Counts => ({});

/** Every owed name that contradicts the code: its thing has a module, or it is owed as two kinds. Pure. */
export const contradictions = (_uses: readonly Use[], _real: Real): string[] => [];

/** Where the committed report differs from today's counts, one line per function and kind. Pure. */
export const staleProblems = (_report: Report, _now: Counts): string[] => [];

const check = Effect.fnUntraced(function* (): Effect.fn.Return<void, CannotRun, never> {
  return yield* new CannotRun({ message: "check-owed-names.ts: the bodies are not written" });
});

if (import.meta.url === `file://${process.argv[1]}`) await runMain(check());
