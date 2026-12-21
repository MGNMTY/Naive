// The handle an element imports to name the function behind a computed output (the output types view: a computed
// output is made of a function and typed inputs). A computation is a module of its own: the record types and
// computations it reads, and the pure function that works its value out from them. Its value is never stored as
// truth; it is worked out on read. A computed output with no code behind it can be written only as an owed name.
import { isOwed, type Owed, type RecordType } from "./record-type.ts";

/** Every record of a type, where a computation reads them all and not one. */
export interface Many<R> { readonly many: R }
export const many = <R extends RecordType<string, unknown>>(of: R): Many<R> => ({ many: of });

/** What a computation may read: one record of a type, every record of a type, or another computation's value. */
export type Source = RecordType<string, unknown> | Many<RecordType<string, unknown>> | Computation<string, Sources, unknown>;
export type Sources = Readonly<Record<string, Source>>;

/** The value a source hands the function. */
export type ValueOf<S> =
  S extends Many<RecordType<string, infer T>> ? readonly T[]
  : S extends RecordType<string, infer T> ? T
  : S extends Computation<string, Sources, infer Out> ? Out
  : never;

/** One computation, as code can name it and run it. */
export interface Computation<Id extends string, S extends Sources, Out> {
  readonly id: Id;
  /** What the value is, in words a person reads. */
  readonly states: string;
  readonly from: S;
  /** Pure: it reads only the values of its sources. No clock, no file, no service. Written as a method so a computation over named sources is still a computation over any sources. */
  compute(_values: { readonly [K in keyof S]: ValueOf<S[K]> }): Out;
}

/** A computation, typed against the record types it reads. */
export const computation = <const Id extends string, const S extends Sources, Out>(spec: Computation<Id, S, Out>): Computation<Id, S, Out> => spec;

const isObj = (u: unknown): u is Record<string, unknown> => typeof u === "object" && u !== null;
export const isComputation = (u: unknown): u is Computation<string, Sources, unknown> =>
  isObj(u) && typeof u["id"] === "string" && typeof u["compute"] === "function" && isObj(u["from"]);

/** What an element may name as the function of a computed output: a computation, or an owed name of kind computation. */
export type ComputationRef = Computation<string, Sources, unknown> | Owed<string>;
export const isComputationRef = (u: unknown): u is ComputationRef => isComputation(u) || isOwed(u);

/** A computation's sources in the order written: the name the function knows each by, the thing read, and whether it reads every record. Pure. */
export const sourcesOf = (c: Computation<string, Sources, unknown>): readonly { readonly name: string, readonly of: { readonly id: string }, readonly many: boolean }[] =>
  Object.entries(c.from).map(([name, s]) => "many" in s ? { name, of: s.many, many: true } : { name, of: s, many: false });

/** What is wrong with a computation's definition: it reads no source (so it is a constant, or reads something it does not declare), or it says nothing about its value. Pure. */
export const definitionProblems = (c: Computation<string, Sources, unknown>): string[] => [
  ...(Object.keys(c.from).length === 0 ? [`${c.id}: reads no source, so it is a constant or reads something it does not declare`] : []),
  ...(c.states.trim() === "" ? [`${c.id}: does not state what its value is`] : []),
];
